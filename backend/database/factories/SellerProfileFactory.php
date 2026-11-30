<?php

namespace Database\Factories;

use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SellerProfile>
 */
class SellerProfileFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $storeName = fake()->company();

        return [
            'user_id' => User::factory(),
            'seller_type' => fake()->randomElement(['individual', 'business']),
            'legal_name' => fake()->optional()->company(),
            'store_name' => $storeName,
            'store_slug' => fake()->unique()->slug().'-'.fake()->unique()->numerify('###'),
            'verification_status' => 'verified',
            'description' => fake()->optional()->sentence(),
            'payout_provider_account_id' => null,
            'status' => 'active',
        ];
    }
}
