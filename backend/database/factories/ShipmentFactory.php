<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Shipment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Shipment>
 */
class ShipmentFactory extends Factory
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
            'carrier' => fake()->randomElement(['Canada Post', 'FedEx', 'UPS']),
            'tracking_number' => fake()->optional()->numerify('###########'),
            'label_path' => null,
            'status' => 'pending',
            'shipped_at' => null,
            'delivered_at' => null,
        ];
    }
}
