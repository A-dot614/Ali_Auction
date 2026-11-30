<?php

namespace Database\Factories;

use App\Models\SellerProfile;
use App\Models\SellerVerificationDocument;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<SellerVerificationDocument>
 */
class SellerVerificationDocumentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $documentType = fake()->randomElement(['identity', 'address', 'business_registration']);

        return [
            'seller_profile_id' => SellerProfile::factory(),
            'document_type' => $documentType,
            'disk' => 'private',
            'path' => 'seller-verifications/test/'.$documentType.'-'.Str::uuid().'.pdf',
            'original_filename' => fake()->word().'.pdf',
            'mime_type' => 'application/pdf',
            'size_bytes' => fake()->numberBetween(1024, 512000),
            'checksum_sha256' => str_repeat('a', 64),
            'status' => 'pending',
            'rejection_reason' => null,
            'submitted_at' => now(),
            'reviewed_at' => null,
            'reviewed_by' => null,
        ];
    }
}
