<?php

namespace Database\Factories;

use App\Models\Dispute;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Dispute>
 */
class DisputeFactory extends Factory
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
            'opened_by' => User::factory(),
            'reason_code' => fake()->randomElement(['item_not_received', 'item_not_as_described', 'payment_issue']),
            'description' => fake()->paragraph(),
            'status' => 'open',
            'resolution' => null,
            'resolved_by' => null,
            'resolved_at' => null,
        ];
    }
}
