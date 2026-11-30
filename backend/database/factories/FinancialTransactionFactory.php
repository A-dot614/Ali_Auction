<?php

namespace Database\Factories;

use App\Models\FinancialTransaction;
use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<FinancialTransaction>
 */
class FinancialTransactionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'aggregate_type' => 'payment',
            'aggregate_id' => (string) fake()->randomNumber(6),
            'transaction_type' => 'payment_capture',
            'direction' => 'credit',
            'amount_minor' => fake()->numberBetween(1000, 100000),
            'currency' => 'CAD',
            'provider' => 'internal',
            'provider_transaction_id' => (string) Str::uuid(),
            'description' => 'Factory financial transaction',
            'metadata' => [],
            'recorded_at' => now(),
        ];
    }
}
