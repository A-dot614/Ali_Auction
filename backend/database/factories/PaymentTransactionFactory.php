<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\PaymentTransaction;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PaymentTransaction>
 */
class PaymentTransactionFactory extends Factory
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
            'provider' => 'stripe',
            'provider_payment_id' => null,
            'provider_payment_intent_id' => null,
            'status' => 'created',
            'amount_minor' => fake()->numberBetween(1000, 100000),
            'currency' => 'CAD',
            'idempotency_key' => (string) Str::uuid(),
            'checkout_url' => null,
            'captured_at' => null,
        ];
    }

    /**
     * Indicate that the transaction was captured.
     */
    public function captured(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'captured',
            'captured_at' => now(),
        ]);
    }
}
