<?php

namespace Database\Factories;

use App\Models\Auction;
use App\Models\ProxyBid;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ProxyBid>
 */
class ProxyBidFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'auction_id' => Auction::factory(),
            'bidder_user_id' => User::factory(),
            'maximum_minor' => fake()->numberBetween(20000, 200000),
            'currency' => 'CAD',
            'status' => 'active',
            'request_id' => (string) Str::uuid(),
            'accepted_at' => now(),
        ];
    }
}
