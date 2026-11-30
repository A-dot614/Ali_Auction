<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\Listing;
use App\Models\Notification;
use App\Models\Order;
use App\Models\RecentlyViewedItem;
use App\Models\User;
use App\Models\WatchlistItem;
use Illuminate\Support\Str;
use Tests\TestCase;

class BuyerExperienceTest extends TestCase
{
    public function test_watchlist_lists_watched_auctions_with_listing_data_and_bid_count(): void
    {
        $user = User::factory()->create();
        $older = $this->publishedAuction();
        $newest = $this->publishedAuction();
        $unwatched = $this->publishedAuction();

        WatchlistItem::factory()->create([
            'user_id' => $user->id,
            'auction_id' => $older->id,
            'created_at' => now()->subDay(),
        ]);
        WatchlistItem::factory()->create([
            'user_id' => $user->id,
            'auction_id' => $newest->id,
            'created_at' => now(),
        ]);
        WatchlistItem::factory()->create(['auction_id' => $unwatched->id]);

        Bid::factory()->create(['auction_id' => $newest->id]);
        Bid::factory()->create(['auction_id' => $newest->id]);

        $response = $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/me/watchlist?per_page=1')
            ->assertOk()
            ->assertJsonPath('data.0.id', $newest->id)
            ->assertJsonPath('data.0.listing.id', $newest->listing_id)
            ->assertJsonPath('data.0.bid_count', 2)
            ->assertJsonPath('meta.pagination.total', 2)
            ->assertJsonPath('meta.pagination.per_page', 1);

        $this->assertArrayHasKey('images', $response->json('data.0.listing'));
        $this->assertArrayHasKey('category', $response->json('data.0.listing'));
    }

    public function test_recently_viewed_upsert_creates_then_updates_timestamp(): void
    {
        $user = User::factory()->create();
        $auction = $this->publishedAuction();

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/v1/me/recently-viewed/{$auction->id}")
            ->assertCreated();

        $this->assertDatabaseCount('recently_viewed_items', 1);

        RecentlyViewedItem::where('user_id', $user->id)->update(['viewed_at' => now()->subDay()]);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/v1/me/recently-viewed/{$auction->id}")
            ->assertOk();

        $this->assertDatabaseCount('recently_viewed_items', 1);
        $this->assertTrue(
            RecentlyViewedItem::where('user_id', $user->id)->firstOrFail()->viewed_at->greaterThan(now()->subHour()),
        );
    }

    public function test_recently_viewed_requires_a_viewable_auction(): void
    {
        $user = User::factory()->create();
        $draftListing = Listing::factory()->create(['status' => 'draft', 'published_at' => null]);
        $auction = Auction::factory()->create(['listing_id' => $draftListing->id]);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/v1/me/recently-viewed/{$auction->id}")
            ->assertForbidden();

        $this->assertDatabaseCount('recently_viewed_items', 0);
    }

    public function test_recently_viewed_list_is_ordered_by_view_time_and_scoped_to_user(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $older = $this->publishedAuction();
        $newest = $this->publishedAuction();
        $other = $this->publishedAuction();

        RecentlyViewedItem::factory()->create([
            'user_id' => $user->id,
            'auction_id' => $older->id,
            'viewed_at' => now()->subDay(),
        ]);
        RecentlyViewedItem::factory()->create([
            'user_id' => $user->id,
            'auction_id' => $newest->id,
            'viewed_at' => now(),
        ]);
        RecentlyViewedItem::factory()->create(['user_id' => $otherUser->id, 'auction_id' => $other->id]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/me/recently-viewed')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $newest->id)
            ->assertJsonPath('data.1.id', $older->id);
    }

    public function test_recently_viewed_delete_only_clears_current_user_rows(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        RecentlyViewedItem::factory()->count(2)->create(['user_id' => $user->id]);
        RecentlyViewedItem::factory()->create(['user_id' => $otherUser->id]);

        $this->actingAs($user, 'sanctum')
            ->deleteJson('/api/v1/me/recently-viewed')
            ->assertOk()
            ->assertJsonPath('meta.deleted', 2);

        $this->assertSame(0, RecentlyViewedItem::where('user_id', $user->id)->count());
        $this->assertSame(1, RecentlyViewedItem::where('user_id', $otherUser->id)->count());
    }

    public function test_buyer_dashboard_returns_real_counts(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $leadingAuction = $this->publishedAuction();
        $losingAuction = $this->publishedAuction();
        $wonAuction = $this->publishedAuction();

        Bid::factory()->create([
            'auction_id' => $leadingAuction->id,
            'bidder_user_id' => $user->id,
            'amount_minor' => 10000,
            'request_id' => (string) Str::uuid(),
        ]);
        Bid::factory()->create([
            'auction_id' => $losingAuction->id,
            'bidder_user_id' => $user->id,
            'amount_minor' => 5000,
            'request_id' => (string) Str::uuid(),
        ]);
        Bid::factory()->create([
            'auction_id' => $losingAuction->id,
            'bidder_user_id' => $otherUser->id,
            'amount_minor' => 9000,
            'request_id' => (string) Str::uuid(),
        ]);
        $winningBid = Bid::factory()->create([
            'auction_id' => $wonAuction->id,
            'bidder_user_id' => $user->id,
            'amount_minor' => 12000,
            'request_id' => (string) Str::uuid(),
        ]);
        $wonAuction->update(['status' => 'closed_sold', 'winning_bid_id' => $winningBid->id]);

        Order::factory()->count(2)->create(['buyer_user_id' => $user->id]);
        Order::factory()->create(['buyer_user_id' => $user->id, 'payment_status' => 'paid']);
        Order::factory()->create(['buyer_user_id' => $otherUser->id]);

        Notification::factory()->count(2)->create(['user_id' => $user->id]);
        Notification::factory()->read()->create(['user_id' => $user->id]);
        Notification::factory()->create(['user_id' => $otherUser->id]);

        WatchlistItem::factory()->count(2)->create(['user_id' => $user->id]);
        WatchlistItem::factory()->create(['user_id' => $otherUser->id]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/me/dashboard')
            ->assertOk()
            ->assertJsonPath('data.active_bids', 2)
            ->assertJsonPath('data.leading_bids', 1)
            ->assertJsonPath('data.won_auctions', 1)
            ->assertJsonPath('data.orders_total', 3)
            ->assertJsonPath('data.orders_awaiting_payment', 2)
            ->assertJsonPath('data.unread_notifications', 2)
            ->assertJsonPath('data.watchlist_count', 2);
    }

    public function test_watchlist_requires_a_viewable_auction(): void
    {
        $buyer = User::factory()->create();
        $publishedAuction = $this->publishedAuction();
        $draftListing = Listing::factory()->create([
            'status' => 'draft',
            'published_at' => null,
        ]);
        $draftAuction = Auction::factory()->create(['listing_id' => $draftListing->id]);

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$publishedAuction->id}/watchlist")
            ->assertCreated();

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$draftAuction->id}/watchlist")
            ->assertForbidden();

        $this->assertDatabaseHas('watchlist_items', [
            'user_id' => $buyer->id,
            'auction_id' => $publishedAuction->id,
        ]);
        $this->assertDatabaseMissing('watchlist_items', [
            'user_id' => $buyer->id,
            'auction_id' => $draftAuction->id,
        ]);
    }

    public function test_watchlist_is_idempotent_on_duplicate_add_and_scoped_on_remove(): void
    {
        $buyer = User::factory()->create();
        $otherBuyer = User::factory()->create();
        $auction = $this->publishedAuction();

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/watchlist")
            ->assertCreated();

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/watchlist")
            ->assertCreated();

        $this->actingAs($otherBuyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/watchlist")
            ->assertCreated();

        $this->assertSame(1, WatchlistItem::where('user_id', $buyer->id)->where('auction_id', $auction->id)->count());

        $this->actingAs($buyer, 'sanctum')
            ->deleteJson("/api/v1/auctions/{$auction->id}/watchlist")
            ->assertOk();

        $this->assertDatabaseMissing('watchlist_items', [
            'user_id' => $buyer->id,
            'auction_id' => $auction->id,
        ]);
        $this->assertDatabaseHas('watchlist_items', [
            'user_id' => $otherBuyer->id,
            'auction_id' => $auction->id,
        ]);
    }

    public function test_watchlist_excludes_moderated_or_soft_deleted_listings_and_blocks_suspended_users(): void
    {
        $buyer = User::factory()->create();
        $suspendedBuyer = User::factory()->create(['status' => 'suspended']);
        $publishedAuction = $this->publishedAuction();
        $removedAuction = $this->publishedAuction();
        $softDeletedAuction = $this->publishedAuction();

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$publishedAuction->id}/watchlist")
            ->assertCreated();
        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$removedAuction->id}/watchlist")
            ->assertCreated();
        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/me/recently-viewed/{$removedAuction->id}")
            ->assertCreated();

        $removedAuction->listing->update(['status' => 'removed']);
        $softDeletedAuction->listing->delete();

        $this->actingAs($buyer, 'sanctum')
            ->getJson('/api/v1/me/watchlist')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $publishedAuction->id)
            ->assertJsonPath('meta.pagination.total', 1);

        $this->actingAs($buyer, 'sanctum')
            ->getJson('/api/v1/me/recently-viewed')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$softDeletedAuction->id}/watchlist")
            ->assertForbidden();

        $this->actingAs($suspendedBuyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$publishedAuction->id}/watchlist")
            ->assertForbidden();
    }

    private function publishedAuction(): Auction
    {
        $listing = Listing::factory()->create([
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);

        return Auction::factory()->create(['listing_id' => $listing->id]);
    }
}
