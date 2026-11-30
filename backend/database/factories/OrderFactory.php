<?php

namespace Database\Factories;

use App\Models\Auction;
use App\Models\Order;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $hammer = fake()->numberBetween(1000, 100000);

        return [
            'auction_id' => Auction::factory(),
            'buyer_user_id' => User::factory(),
            'seller_id' => SellerProfile::factory(),
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'shipping_status' => 'not_required',
            'currency' => 'CAD',
            'hammer_price_minor' => $hammer,
            'subtotal_minor' => $hammer,
            'total_minor' => $hammer,
            'tracking_reference' => 'ALI-'.fake()->unique()->numerify('########'),
            'shipping_address_snapshot' => null,
            'paid_at' => null,
        ];
    }

    /**
     * Indicate that the order has been paid.
     */
    public function paid(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'paid',
            'payment_status' => 'paid',
            'paid_at' => now(),
        ]);
    }
}
