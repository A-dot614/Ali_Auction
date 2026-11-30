<?php

namespace Database\Factories;

use App\Models\SellerProfile;
use App\Models\SellerSubscription;
use App\Models\SubscriptionPlan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SellerSubscription>
 */
class SellerSubscriptionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'seller_profile_id' => SellerProfile::factory(),
            'subscription_plan_id' => SubscriptionPlan::factory(),
            'status' => 'active',
            'provider_subscription_id' => null,
            'current_period_end' => now()->addMonth(),
        ];
    }
}
