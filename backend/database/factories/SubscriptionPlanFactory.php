<?php

namespace Database\Factories;

use App\Models\SubscriptionPlan;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SubscriptionPlan>
 */
class SubscriptionPlanFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'code' => fake()->unique()->randomElement(['free', 'starter', 'pro', 'business']),
            'name' => fake()->words(2, true),
            'price_minor' => fake()->numberBetween(0, 50000),
            'billing_interval' => fake()->randomElement(['month', 'year']),
            'monthly_listing_limit' => fake()->numberBetween(5, 100),
            'is_active' => true,
        ];
    }
}
