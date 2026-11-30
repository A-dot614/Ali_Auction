<?php

namespace Tests\Feature;

use App\Exceptions\DomainException;
use App\Http\Middleware\EnsureRole;
use App\Models\Dispute;
use App\Models\Order;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Http\Request;
use Tests\TestCase;

class AdminSecurityFixesTest extends TestCase
{
    public function test_overview_gmv_includes_only_paid_orders(): void
    {
        Order::factory()->create([
            'payment_status' => 'paid',
            'hammer_price_minor' => 5000,
        ]);
        Order::factory()->create([
            'payment_status' => 'unpaid',
            'hammer_price_minor' => 7000,
        ]);

        $this->actingAs($this->staff('admin'), 'sanctum')
            ->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonPath('data.gmv_minor', 5000);
    }

    public function test_admin_cannot_suspend_or_close_own_account(): void
    {
        $admin = $this->staff('admin');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/users/{$admin->id}/status", [
                'status' => 'suspended',
                'reason' => 'Self action',
            ])
            ->assertForbidden()
            ->assertJsonPath('error.code', 'CANNOT_CHANGE_OWN_STATUS');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/users/{$admin->id}/status", [
                'status' => 'closed',
                'reason' => 'Self action',
            ])
            ->assertForbidden()
            ->assertJsonPath('error.code', 'CANNOT_CHANGE_OWN_STATUS');

        $this->assertSame('active', $admin->fresh()->status);
    }

    public function test_closing_user_revokes_all_tokens(): void
    {
        $target = User::factory()->create();
        $token = $target->createToken('mobile');

        $this->actingAs($this->staff('admin'), 'sanctum')
            ->patchJson("/api/v1/admin/users/{$target->id}/status", [
                'status' => 'closed',
                'reason' => 'Policy violation',
            ])
            ->assertOk();

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $token->accessToken->id]);
    }

    public function test_ensure_role_returns_unauthenticated_for_guests_and_forbidden_for_wrong_role(): void
    {
        try {
            (new EnsureRole)->handle(Request::create('/api/v1/admin/overview'), fn () => response('ok'), 'admin');
            $this->fail('EnsureRole did not reject the unauthenticated request.');
        } catch (DomainException $exception) {
            $this->assertSame(401, $exception->statusCode);
            $this->assertSame('UNAUTHENTICATED', $exception->errorCode);
        }

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->getJson('/api/v1/admin/overview')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');
    }

    public function test_moderator_receives_dispute_management_permission_from_seeder(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $moderator = User::factory()->create();
        $moderator->roles()->attach(Role::where('slug', 'moderator')->firstOrFail());
        $dispute = Dispute::factory()->create(['status' => 'open']);

        $this->assertTrue($moderator->fresh()->hasPermission('disputes.manage'));

        $this->actingAs($moderator, 'sanctum')
            ->postJson("/api/v1/admin/disputes/{$dispute->id}/resolution", [
                'status' => 'resolved',
                'resolution' => 'Reviewed and resolved.',
            ])
            ->assertOk();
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
