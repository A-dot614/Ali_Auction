<?php

namespace Database\Factories;

use App\Models\Auction;
use App\Models\Listing;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Auction>
 */
class AuctionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'listing_id' => Listing::factory(),
            'status' => 'active',
            'currency' => 'CAD',
            'starting_price_minor' => fake()->numberBetween(1000, 100000),
            'reserve_price_minor' => null,
            'current_price_minor' => 0,
            'bid_increment_minor' => 100,
            'extension_count' => 0,
            'starts_at' => now()->subDay(),
            'ends_at' => now()->addDay(),
        ];
    }

    /**
     * Indicate that the auction has already ended.
     */
    public function ended(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'active',
            'starts_at' => now()->subDays(2),
            'ends_at' => now()->subMinute(),
        ]);
    }

    /**
     * Indicate that the auction has not started yet.
     */
    public function scheduled(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'scheduled',
            'starts_at' => now()->addDay(),
            'ends_at' => now()->addDays(3),
        ]);
    }

    /**
     * Indicate that the auction has a reserve price.
     */
    public function withReserve(int $reserveMinor): static
    {
        return $this->state(fn (array $attributes) => [
            'reserve_price_minor' => $reserveMinor,
        ]);
    }
}
