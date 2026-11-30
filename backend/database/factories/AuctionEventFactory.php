<?php

namespace Database\Factories;

use App\Models\Auction;
use App\Models\AuctionEvent;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AuctionEvent>
 */
class AuctionEventFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'auction_id' => Auction::factory(),
            'event_type' => 'auction.bid.accepted',
            'payload' => [],
            'actor_user_id' => null,
            'occurred_at' => now(),
        ];
    }
}
