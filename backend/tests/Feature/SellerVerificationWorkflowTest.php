<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\SellerVerificationDocument;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SellerVerificationWorkflowTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('private');
    }

    public function test_seller_can_list_upload_and_delete_private_verification_documents(): void
    {
        $sellerUser = User::factory()->create();
        $seller = SellerProfile::factory()->create([
            'user_id' => $sellerUser->id,
            'verification_status' => 'not_submitted',
        ]);

        $this->actingAs($sellerUser, 'sanctum')
            ->getJson('/api/v1/seller/verification/documents')
            ->assertOk()
            ->assertJsonPath('data', []);

        $response = $this->actingAs($sellerUser, 'sanctum')->postJson(
            '/api/v1/seller/verification/documents',
            [
                'document_type' => 'identity',
                'file' => UploadedFile::fake()->create('identity.pdf', 100, 'application/pdf'),
            ],
        )->assertCreated();

        $document = SellerVerificationDocument::where('seller_profile_id', $seller->id)->firstOrFail();

        $response->assertJsonPath('data.document_type', 'identity')
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.original_filename', 'identity.pdf')
            ->assertJsonMissingPath('data.path')
            ->assertJsonMissingPath('data.disk')
            ->assertJsonMissingPath('data.checksum_sha256');

        $this->assertSame('private', $document->disk);
        $this->assertSame('pending', $document->status);
        $this->assertSame('pending', $seller->fresh()->verification_status);
        Storage::disk('private')->assertExists($document->path);
        $this->assertSame('private', Storage::disk('private')->getVisibility($document->path));

        $this->actingAs($sellerUser, 'sanctum')
            ->deleteJson("/api/v1/seller/verification/documents/{$document->id}")
            ->assertOk()
            ->assertJsonPath('data.message', 'Verification document deleted.');

        $this->assertDatabaseMissing('seller_verification_documents', ['id' => $document->id]);
        Storage::disk('private')->assertMissing($document->path);
        $this->assertSame(1, AuditLog::where('action', 'seller.verification_document_uploaded')->count());
        $this->assertSame(1, AuditLog::where('action', 'seller.verification_document_deleted')->count());
    }

    public function test_seller_cannot_delete_another_sellers_document(): void
    {
        $owner = SellerProfile::factory()->create();
        $document = SellerVerificationDocument::factory()->create([
            'seller_profile_id' => $owner->id,
            'status' => 'pending',
        ]);
        $otherUser = User::factory()->create();
        SellerProfile::factory()->create(['user_id' => $otherUser->id]);

        $this->actingAs($otherUser, 'sanctum')
            ->deleteJson("/api/v1/seller/verification/documents/{$document->id}")
            ->assertForbidden();

        $this->assertModelExists($document);
    }

    public function test_invalid_document_type_is_rejected_without_storing_a_file(): void
    {
        $sellerUser = User::factory()->create();
        SellerProfile::factory()->create(['user_id' => $sellerUser->id]);

        $response = $this->actingAs($sellerUser, 'sanctum')->postJson(
            '/api/v1/seller/verification/documents',
            [
                'document_type' => 'tax_return',
                'file' => UploadedFile::fake()->create('identity.pdf', 100, 'application/pdf'),
            ],
        )->assertUnprocessable()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR');

        $this->assertArrayHasKey('document_type', $response->json('error.details'));
        $this->assertSame(0, SellerVerificationDocument::count());
    }

    public function test_admin_can_list_download_and_review_documents(): void
    {
        $seller = SellerProfile::factory()->create([
            'verification_status' => 'pending',
        ]);
        $document = SellerVerificationDocument::factory()->create([
            'seller_profile_id' => $seller->id,
            'status' => 'pending',
        ]);
        Storage::disk('private')->put($document->path, 'private document body');
        $admin = $this->staff('admin');

        $this->actingAs($admin, 'sanctum')
            ->getJson("/api/v1/admin/seller-verifications/{$seller->id}/documents")
            ->assertOk()
            ->assertJsonPath('data.0.id', $document->id)
            ->assertJsonMissingPath('data.0.path');

        $download = $this->actingAs($admin, 'sanctum')
            ->get("/api/v1/admin/verification-documents/{$document->id}/download")
            ->assertOk();

        $this->assertSame('private document body', $download->streamedContent());

        $this->actingAs($admin, 'sanctum')->postJson(
            "/api/v1/admin/seller-verifications/{$seller->id}/review",
            [
                'status' => 'approved',
                'reason' => 'Documents reviewed.',
            ],
        )->assertOk()
            ->assertJsonPath('data.verification_status', 'approved');

        $this->assertSame('approved', $seller->fresh()->verification_status);
        $this->assertDatabaseHas('seller_verification_documents', [
            'id' => $document->id,
            'status' => 'approved',
            'reviewed_by' => $admin->id,
        ]);
        $this->assertSame(1, AuditLog::where('action', 'seller.verification_document_downloaded')->count());
        $this->assertSame(1, AuditLog::where('action', 'seller.verification_reviewed')->count());
    }

    public function test_support_role_cannot_review_verification_documents(): void
    {
        $seller = SellerProfile::factory()->create(['verification_status' => 'pending']);

        $this->actingAs($this->staff('support'), 'sanctum')->postJson(
            "/api/v1/admin/seller-verifications/{$seller->id}/review",
            [
                'status' => 'approved',
                'reason' => 'Documents reviewed.',
            ],
        )->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');

        $this->assertSame('pending', $seller->fresh()->verification_status);
    }

    private function staff(string ...$roles): User
    {
        $user = User::factory()->create();

        foreach ($roles as $role) {
            $user->roles()->attach(Role::firstOrCreate(['slug' => $role], ['name' => $role]));
        }

        return $user;
    }
}
