<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\AuctionEvent;
use App\Models\User;
use App\Models\WatchlistItem;
use Illuminate\Support\Str;
use Tests\TestCase;

class AntiSnipingTest extends TestCase
{
    public function test_anti_sniping_is_disabled_by_default(): void
    {
        $auction = $this->createAuction(['ends_at' => now()->addSeconds(30)]);
        $originalEndsAt = $auction->ends_at->copy();
        $bidder = User::factory()->create();

        $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            $this->bidPayload(10000),
        )->assertCreated();

        $fresh = $auction->fresh();
        $this->assertTrue($fresh->ends_at->equalTo($originalEndsAt));
        $this->assertSame('active', $fresh->status);
        $this->assertSame(0, (int) $fresh->extension_count);
    }

    public function test_late_bid_extends_auction_and_records_event(): void
    {
        config(['auction.anti_sniping.enabled' => true]);
        config(['auction.anti_sniping.threshold_seconds' => 60]);
        config(['auction.anti_sniping.duration_seconds' => 300]);
        config(['auction.anti_sniping.max_extensions' => 3]);

        $endsAt = now()->addSeconds(30);
        $auction = $this->createAuction(['ends_at' => $endsAt]);
        $bidder = User::factory()->create();
        $watcher = User::factory()->create();
        WatchlistItem::create([
            'auction_id' => $auction->id,
            'user_id' => $watcher->id,
        ]);

        $this->actingAs($bidder, 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            $this->bidPayload(10000),
        )->assertCreated();

        $fresh = $auction->fresh();

        $this->assertSame('extended', $fresh->status);
        $this->assertSame(1, (int) $fresh->extension_count);
        $this->assertTrue($fresh->ends_at->greaterThan($endsAt));
        $this->assertNotNull($fresh->original_ends_at);
        $this->assertSame($endsAt->timestamp, $fresh->original_ends_at->timestamp);

        $this->assertDatabaseHas('auction_events', [
            'auction_id' => $auction->id,
            'event_type' => 'auction.extended',
        ]);

        $this->assertTrue(
            AuctionEvent::where('auction_id', $auction->id)->where('event_type', 'auction.extended')->exists()
        );

        $this->assertDatabaseHas('notifications', [
            'user_id' => $watcher->id,
            'type' => 'auction.extended',
        ]);
    }

    public function test_extension_stops_at_configured_maximum(): void
    {
        config(['auction.anti_sniping.enabled' => true]);
        config(['auction.anti_sniping.threshold_seconds' => 60]);
        config(['auction.anti_sniping.duration_seconds' => 30]);
        config(['auction.anti_sniping.max_extensions' => 2]);

        $auction = $this->createAuction(['ends_at' => now()->addSeconds(30)]);
        $bidderA = User::factory()->create();
        $bidderB = User::factory()->create();

        for ($step = 0; $step < 4; $step++) {
            $amount = 10000 + ($step * 100);
            $bidder = $step % 2 === 0 ? $bidderA : $bidderB;

            $this->actingAs($bidder, 'sanctum')->postJson(
                "/api/v1/auctions/{$auction->id}/bids",
                $this->bidPayload($amount),
            )->assertCreated();

            // Keep the auction inside the snipe window after each extension.
            $auction->update(['ends_at' => now()->addSeconds(20)]);
        }

        $this->assertSame(2, (int) $auction->fresh()->extension_count);
    }

    public function test_per_auction_overrides_take_precedence_over_platform_config(): void
    {
        config(['auction.anti_sniping.enabled' => true]);
        config(['auction.anti_sniping.threshold_seconds' => 60]);
        config(['auction.anti_sniping.duration_seconds' => 300]);
        config(['auction.anti_sniping.max_extensions' => 3]);

        $auction = $this->createAuction([
            'ends_at' => now()->addSeconds(5),
            'extension_threshold_seconds' => 10,
            'extension_duration_seconds' => 45,
            'max_extensions' => 1,
        ]);

        $this->actingAs(User::factory()->create(), 'sanctum')->postJson(
            "/api/v1/auctions/{$auction->id}/bids",
            $this->bidPayload(10000),
        )->assertCreated();

        $fresh = $auction->fresh();

        $this->assertSame(1, (int) $fresh->extension_count);
        $this->assertTrue($fresh->ends_at->between(now()->addSeconds(40), now()->addSeconds(50)));
    }

    /**
     * @return array{amount_minor: int, currency: string, idempotency_key: string}
     */
    private function bidPayload(int $amountMinor): array
    {
        return [
            'amount_minor' => $amountMinor,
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
