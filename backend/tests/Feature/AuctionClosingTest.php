<?php

namespace Tests\Feature;

use App\Jobs\CloseAuction;
use App\Models\Auction;
use App\Models\Bid;
use App\Models\Order;
use App\Models\User;
use App\Services\AuctionService;
use Illuminate\Support\Str;
use Tests\TestCase;

class AuctionClosingTest extends TestCase
{
    public function test_closing_auction_with_winning_bid_creates_order(): void
    {
        $auction = Auction::factory()->ended()->create([
            'status' => 'active',
            'starting_price_minor' => 10000,
            'current_price_minor' => 15000,
        ]);
        $bidder = User::factory()->create();

        Bid::create([
            'auction_id' => $auction->id,
            'bidder_user_id' => $bidder->id,
            'amount_minor' => 15000,
            'currency' => 'CAD',
            'bid_type' => 'manual',
            'request_id' => (string) Str::uuid(),
            'accepted_at' => now()->subMinute(),
        ]);

        $order = app(AuctionService::class)->closeAuction($auction->id);

        $this->assertNotNull($order);
        $this->assertSame($bidder->id, $order->buyer_user_id);
        $this->assertSame(15000, $order->hammer_price_minor);

        $this->assertDatabaseHas('auctions', [
            'id' => $auction->id,
            'status' => 'closed_sold',
            'winning_bid_id' => $auction->bids()->first()->id,
        ]);

        $this->assertDatabaseHas('listings', [
            'id' => $auction->listing_id,
            'status' => 'sold',
        ]);
    }

    public function test_closing_auction_below_reserve_creates_no_order(): void
    {
        $auction = Auction::factory()->ended()->create([
            'status' => 'active',
            'starting_price_minor' => 10000,
            'current_price_minor' => 5000,
            'reserve_price_minor' => 20000,
        ]);
        $bidder = User::factory()->create();

        Bid::create([
            'auction_id' => $auction->id,
            'bidder_user_id' => $bidder->id,
            'amount_minor' => 5000,
            'currency' => 'CAD',
            'bid_type' => 'manual',
            'request_id' => (string) Str::uuid(),
            'accepted_at' => now()->subMinute(),
        ]);

        $order = app(AuctionService::class)->closeAuction($auction->id);

        $this->assertNull($order);
        $this->assertDatabaseHas('auctions', [
            'id' => $auction->id,
            'status' => 'closed_unsold',
        ]);
        $this->assertSame(0, Order::where('auction_id', $auction->id)->count());
    }

    public function test_closing_auction_is_idempotent(): void
    {
        $auction = Auction::factory()->ended()->create(['status' => 'active']);
        $bidder = User::factory()->create();

        Bid::create([
            'auction_id' => $auction->id,
            'bidder_user_id' => $bidder->id,
            'amount_minor' => 10000,
            'currency' => 'CAD',
            'bid_type' => 'manual',
            'request_id' => (string) Str::uuid(),
            'accepted_at' => now()->subMinute(),
        ]);

        $service = app(AuctionService::class);

        $firstOrder = $service->closeAuction($auction->id);
        $secondOrder = $service->closeAuction($auction->id);

        $this->assertNotNull($firstOrder);
        $this->assertNotNull($secondOrder);
        $this->assertSame($firstOrder->id, $secondOrder->id);
        $this->assertSame(1, Order::where('auction_id', $auction->id)->count());
    }

    public function test_cannot_close_auction_before_end_time(): void
    {
        $auction = Auction::factory()->create([
            'status' => 'active',
            'ends_at' => now()->addDay(),
        ]);

        $this->expectExceptionMessage('The auction has not ended yet.');

        app(AuctionService::class)->closeAuction($auction->id);
    }

    public function test_close_auction_job_dispatches_service(): void
    {
        $auction = Auction::factory()->ended()->create(['status' => 'active']);

        CloseAuction::dispatch($auction->id);

        $this->assertDatabaseHas('auctions', [
            'id' => $auction->id,
            'status' => 'closed_unsold',
        ]);
    }
}
