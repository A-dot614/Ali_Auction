<?php

namespace Database\Factories;

use App\Models\Listing;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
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
            'listing_id' => Listing::factory(),
            'title_snapshot' => fake()->sentence(4),
            'unit_price_minor' => fake()->numberBetween(1000, 100000),
            'quantity' => 1,
        ];
    }
}
