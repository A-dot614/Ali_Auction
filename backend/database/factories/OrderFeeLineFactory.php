<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderFeeLine;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderFeeLine>
 */
class OrderFeeLineFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'fee_code' => fake()->randomElement(['buyer_premium', 'shipping', 'processing']),
            'description' => fake()->sentence(3),
            'amount_minor' => fake()->numberBetween(0, 5000),
            'currency' => 'CAD',
        ];
    }
}
