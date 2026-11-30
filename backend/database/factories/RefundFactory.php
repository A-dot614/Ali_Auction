<?php

namespace Database\Factories;

use App\Models\PaymentTransaction;
use App\Models\Refund;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Refund>
 */
class RefundFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'payment_transaction_id' => PaymentTransaction::factory(),
            'provider_refund_id' => null,
            'amount_minor' => fake()->numberBetween(1000, 100000),
            'currency' => 'CAD',
            'reason' => fake()->sentence(),
            'status' => 'pending',
            'created_by' => User::factory(),
        ];
    }
}
