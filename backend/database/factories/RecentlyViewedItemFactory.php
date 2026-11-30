<?php

namespace Database\Factories;

use App\Models\Auction;
use App\Models\RecentlyViewedItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RecentlyViewedItem>
 */
class RecentlyViewedItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'auction_id' => Auction::factory(),
            'viewed_at' => now(),
        ];
    }
}
