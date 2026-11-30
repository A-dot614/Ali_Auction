<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\ProxyBid;
use App\Models\User;
use App\Services\AuctionService;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProxyBiddingTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config(['auction.proxy_bidding.enabled' => true]);
    }

    public function test_proxy_bidding_remains_disabled_until_rules_are_approved(): void
    {
        config(['auction.proxy_bidding.enabled' => false]);

        $auction = $this->createAuction();
        $bidder = User::factory()->create();

        $this->actingAs($bidder, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(12000),
        )->assertConflict()
            ->assertJsonPath('error.code', 'NOT_IMPLEMENTED_PENDING_DECISION');
    }

    public function test_confidential_maximum_is_stored_and_public_bid_opens_at_minimum(): void
    {
        $auction = $this->createAuction();
        $bidder = User::factory()->create();

        $response = $this->actingAs($bidder, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(12000),
        );

        $response->assertCreated()
            ->assertJsonPath('data.bid.amount_minor', 10000)
            ->assertJsonPath('data.bid.bid_type', 'proxy');

        $this->assertDatabaseHas('proxy_bids', [
            'auction_id' => $auction->id,
            'bidder_user_id' => $bidder->id,
            'maximum_minor' => 12000,
        ]);

        // The private maximum must never be part of a public bid response.
        $this->assertStringNotContainsString('maximum_minor', $response->getContent());
    }

    public function test_proxy_bid_automatically_counters_manual_bids_without_exceeding_maximum(): void
    {
        $auction = $this->createAuction();
        $proxyBidder = User::factory()->create();
        $manualBidder = User::factory()->create();

        $this->actingAs($proxyBidder, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(12000),
        )->assertCreated();

        foreach ([10100, 10300, 10500, 10700, 10900, 11100, 11300, 11500, 11700, 11900] as $manualAmount) {
            $this->actingAs($manualBidder, 'sanctum')->postJson(
                "/api/v1/auctions/{$auction->id}/bids",
                [
                    'amount_minor' => $manualAmount,
                    'currency' => 'CAD',
                    'idempotency_key' => (string) Str::uuid(),
                ],
            )->assertCreated();

            $this->assertSame($manualAmount + 100, $auction->fresh()->current_price_minor);
        }

        // The proxy maximum has been reached; the next manual bid wins.
        $this->actingAs($manualBidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            [
                'amount_minor' => 12100,
                'currency' => 'CAD',
                'idempotency_key' => (string) Str::uuid(),
            ],
        )->assertCreated();

        $this->assertSame(12100, $auction->fresh()->current_price_minor);

        /** @var Bid $winningBid */
        $winningBid = Bid::where('auction_id', $auction->id)
            ->orderByDesc('amount_minor')
            ->firstOrFail();

        $this->assertSame($manualBidder->id, $winningBid->bidder_user_id);
        $this->assertSame('manual', $winningBid->bid_type);

        // Every public step is recorded, including proxy steps.
        $this->assertSame(22, Bid::where('auction_id', $auction->id)->count());
        $this->assertSame(12000, ProxyBid::where('auction_id', $auction->id)->max('maximum_minor'));
    }

    public function test_equal_maxima_are_won_by_the_earliest_submitted_maximum(): void
    {
        $auction = $this->createAuction(['ends_at' => now()->addHour()]);
        $firstBidder = User::factory()->create();
        $secondBidder = User::factory()->create();

        $this->actingAs($firstBidder, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(12000),
        )->assertCreated();

        $this->travel(1)->minute();

        $this->actingAs($secondBidder, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(12000),
        )->assertCreated();

        /** @var Bid $leader */
        $leader = Bid::where('auction_id', $auction->id)
            ->orderByDesc('amount_minor')
            ->orderBy('accepted_at')
            ->firstOrFail();

        $this->assertSame($firstBidder->id, $leader->bidder_user_id);

        $auction->update(['ends_at' => now()->subMinute()]);
        $order = app(AuctionService::class)->closeAuction($auction->id);

        $this->assertNotNull($order);
        $this->assertSame($firstBidder->id, $order->buyer_user_id);
    }

    public function test_highest_maximum_wins_when_multiple_proxies_compete(): void
    {
        $auction = $this->createAuction();
        $low = User::factory()->create();
        $high = User::factory()->create();
        $middle = User::factory()->create();

        $this->actingAs($low, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(11000),
        )->assertCreated();

        $this->actingAs($middle, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(12000),
        )->assertCreated();

        $this->actingAs($high, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(13000),
        )->assertCreated();

        /** @var Bid $leader */
        $leader = Bid::where('auction_id', $auction->id)
            ->orderByDesc('amount_minor')
            ->orderBy('accepted_at')
            ->firstOrFail();

        $this->assertSame($high->id, $leader->bidder_user_id);
        $this->assertLessThanOrEqual(13000, $leader->amount_minor);
    }

    public function test_proxy_maximum_is_not_exposed_in_public_bid_history(): void
    {
        $auction = $this->createAuction();
        $bidder = User::factory()->create();

        $this->actingAs($bidder, 'sanctum')->putJson(
            "/api/v1/auctions/{$auction->id}/proxy-bid",
            $this->proxyPayload(15000),
        )->assertCreated();

        $this->getJson("/api/v1/auctions/{$auction->id}/bids")
            ->assertOk()
            ->assertJsonMissingPath('data.0.maximum_minor')
            ->assertJsonPath('data.0.amount_minor', 10000);
    }

    /**
     * @return array{maximum_minor: int, currency: string, idempotency_key: string}
     */
    private function proxyPayload(int $maximumMinor): array
    {
        return [
            'maximum_minor' => $maximumMinor,
            'currency' => 'CAD',
            'idempotency_key' => (string) Str::uuid(),
        ];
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
