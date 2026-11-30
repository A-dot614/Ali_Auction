<?php

namespace Database\Factories;

use App\Models\OutboxEvent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OutboxEvent>
 */
class OutboxEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'aggregate_type' => 'auction',
            'aggregate_id' => (string) fake()->numberBetween(1, 1000),
            'event_type' => fake()->randomElement(['auction.bid.accepted', 'auction.closed_sold', 'auction.closed_unsold']),
            'payload' => [],
            'published_at' => null,
            'attempts' => 0,
        ];
    }
}
