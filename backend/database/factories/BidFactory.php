<?php

namespace Database\Factories;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Bid>
 */
class BidFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'auction_id' => Auction::factory(),
            'bidder_user_id' => User::factory(),
            'amount_minor' => fake()->numberBetween(1000, 100000),
            'currency' => 'CAD',
            'bid_type' => 'manual',
            'request_id' => (string) Str::uuid(),
            'accepted_at' => now(),
        ];
    }
}
