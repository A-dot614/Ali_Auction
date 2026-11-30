<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\User;
use Illuminate\Support\Str;
use Tests\TestCase;

class AuctionBiddingTest extends TestCase
{
    public function test_active_user_can_place_valid_bid(): void
    {
        $auction = $this->createAuction();
        $bidder = User::factory()->create();

        $response = $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10000,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        );

        $response->assertCreated()
            ->assertJsonPath('data.accepted', true)
            ->assertJsonPath('data.bid.amount_minor', 10000);

        $this->assertDatabaseHas('bids', [
            'auction_id' => $auction->id,
            'bidder_user_id' => $bidder->id,
            'amount_minor' => 10000,
        ]);

        $this->assertDatabaseHas('auctions', [
            'id' => $auction->id,
            'current_price_minor' => 10000,
        ]);
    }

    public function test_bid_below_minimum_is_rejected(): void
    {
        $auction = $this->createAuction(['current_price_minor' => 10000, 'bid_increment_minor' => 500]);
        $bidder = User::factory()->create();

        $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10100,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertUnprocessable()
            ->assertJsonPath('error.code', 'BID_TOO_LOW');
    }

    public function test_seller_cannot_bid_on_own_auction(): void
    {
        $auction = $this->createAuction();
        $sellerUser = $auction->listing->seller->user;

        $this->actingAs($sellerUser, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10000,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertForbidden()
            ->assertJsonPath('error.code', 'BIDDER_NOT_ELIGIBLE');
    }

    public function test_suspended_user_cannot_bid(): void
    {
        $auction = $this->createAuction();
        $bidder = User::factory()->suspended()->create();

        $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10000,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertForbidden();
    }

    public function test_duplicate_idempotency_key_does_not_create_second_bid(): void
    {
        $auction = $this->createAuction();
        $bidder = User::factory()->create();
        $key = (string) Str::uuid();

        $payload = [
            'amount_minor' => 10000,
            'currency' => 'CAD',
            'idempotency_key' => $key,
        ];

        $this->actingAs($bidder, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/bids", $payload)
            ->assertCreated();

        $this->actingAs($bidder, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/bids", $payload)
            ->assertCreated()
            ->assertJsonPath('data.bid.amount_minor', 10000);

        $this->assertSame(1, Bid::where('request_id', $key)->count());
    }

    public function test_currency_mismatch_is_rejected(): void
    {
        $auction = $this->createAuction();
        $bidder = User::factory()->create();

        $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10000,
                'currency' => 'USD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertUnprocessable()
            ->assertJsonPath('error.code', 'CURRENCY_MISMATCH');
    }

    public function test_bid_on_ended_auction_is_rejected(): void
    {
        $auction = $this->createAuction(['ends_at' => now()->subMinute()]);
        $bidder = User::factory()->create();

        $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10000,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertConflict()
            ->assertJsonPath('error.code', 'AUCTION_CLOSED');
    }

    public function test_unauthenticated_user_cannot_bid(): void
    {
        $auction = $this->createAuction();

        $this->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 10000,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertUnauthorized();
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function createAuction(array $overrides = []): Auction
    {
        return Auction::factory()->create(array_merge([
            'status' => 'active',
            'currency' => 'CAD',
            'starting_price_minor' => 10000,
            'current_price_minor' => 0,
            'bid_increment_minor' => 100,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addDay(),
        ], $overrides));
    }
}
