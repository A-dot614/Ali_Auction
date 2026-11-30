<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\Dispute;
use App\Models\Listing;
use App\Models\Order;
use App\Models\SellerPayout;
use App\Models\SellerProfile;
use App\Models\User;
use Tests\TestCase;

class SellerAnalyticsTest extends TestCase
{
    public function test_seller_dashboard_reports_only_own_real_metrics(): void
    {
        $data = $this->seedSellerData();

        $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/dashboard')
            ->assertOk()
            ->assertJsonPath('data.listings_total', 3)
            ->assertJsonPath('data.listings_published', 1)
            ->assertJsonPath('data.listings_pending_review', 1)
            ->assertJsonPath('data.auctions_active', 1)
            ->assertJsonPath('data.auctions_ended', 2)
            ->assertJsonPath('data.auctions_sold', 1)
            ->assertJsonPath('data.bids_received', 3)
            ->assertJsonPath('data.unique_bidders', 2)
            ->assertJsonPath('data.orders_total', 3)
            ->assertJsonPath('data.gmv_minor', 30000)
            ->assertJsonPath('data.pending_payout_minor', 5000)
            ->assertJsonPath('data.open_disputes', 1);
    }

    public function test_seller_analytics_uses_paid_orders_and_closed_auctions(): void
    {
        $data = $this->seedSellerData();

        $response = $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/analytics')
            ->assertOk()
            ->assertJsonPath('data.sell_through_rate', 0.5)
            ->assertJsonPath('data.auctions_sold', 1)
            ->assertJsonCount(3, 'data.top_listings')
            ->assertJsonPath('data.top_listings.0.listing_id', $data['publishedListing']->id)
            ->assertJsonPath('data.top_listings.0.bid_count', 2);

        $this->assertCount(2, $response->json('data.sales_by_month'));
        $this->assertSame(30000, collect($response->json('data.sales_by_month'))->sum('gmv_minor'));
        $this->assertSame(2, collect($response->json('data.sales_by_month'))->sum('orders'));
        $this->assertSame(
            now()->subMonth()->format('Y-m'),
            $response->json('data.sales_by_month.0.month'),
        );
    }

    public function test_seller_orders_are_scoped_to_seller_and_paginated(): void
    {
        $data = $this->seedSellerData();

        $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/orders?per_page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.pagination.total', 3)
            ->assertJsonPath('meta.pagination.per_page', 1);
    }

    public function test_seller_auctions_are_scoped_and_filterable_by_status(): void
    {
        $data = $this->seedSellerData();

        $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/auctions')
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 3);

        $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/auctions?status=closed_sold')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $data['soldAuction']->id);
    }

    public function test_seller_payouts_expose_only_amount_status_and_created_at(): void
    {
        $data = $this->seedSellerData();

        $response = $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/payouts')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.status', 'pending_approval');

        $this->assertSame(['amount_minor', 'status', 'created_at'], array_keys($response->json('data.0')));
    }

    public function test_user_without_seller_profile_cannot_read_seller_analytics(): void
    {
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->getJson('/api/v1/seller/analytics')
            ->assertNotFound()
            ->assertJsonPath('error.code', 'SELLER_PROFILE_NOT_FOUND');
    }

    public function test_seller_listings_endpoint_returns_only_own_unpublished_and_published_rows(): void
    {
        $data = $this->seedSellerData();

        $response = $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/listings?per_page=20')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('meta.pagination.total', 3);

        $ids = collect($response->json('data'))->pluck('id')->all();
        $this->assertContains($data['publishedListing']->id, $ids);

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->getJson('/api/v1/seller/listings')
            ->assertNotFound()
            ->assertJsonPath('error.code', 'SELLER_PROFILE_NOT_FOUND');
    }

    public function test_top_listings_include_current_price_and_status(): void
    {
        $data = $this->seedSellerData();

        $this->actingAs($data['seller']->user, 'sanctum')
            ->getJson('/api/v1/seller/analytics')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [
                    'top_listings' => [
                        '*' => ['listing_id', 'title', 'status', 'bid_count', 'current_price_minor', 'hammer_price_minor'],
                    ],
                ],
            ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function seedSellerData(): array
    {
        $seller = SellerProfile::factory()->create();
        $otherSeller = SellerProfile::factory()->create();
        $bidderOne = User::factory()->create();
        $bidderTwo = User::factory()->create();

        $publishedListing = Listing::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);
        $pendingListing = Listing::factory()->create(['seller_id' => $seller->id, 'status' => 'pending_review']);
        $draftListing = Listing::factory()->create(['seller_id' => $seller->id, 'status' => 'draft']);
        $otherListing = Listing::factory()->create(['seller_id' => $otherSeller->id, 'status' => 'published']);

        $activeAuction = Auction::factory()->create(['listing_id' => $publishedListing->id, 'status' => 'active']);
        $soldAuction = Auction::factory()->create(['listing_id' => $pendingListing->id, 'status' => 'closed_sold']);
        $unsoldAuction = Auction::factory()->create(['listing_id' => $draftListing->id, 'status' => 'closed_unsold']);
        $otherAuction = Auction::factory()->create(['listing_id' => $otherListing->id, 'status' => 'closed_sold']);

        Bid::factory()->create(['auction_id' => $activeAuction->id, 'bidder_user_id' => $bidderOne->id, 'amount_minor' => 10000]);
        Bid::factory()->create(['auction_id' => $activeAuction->id, 'bidder_user_id' => $bidderTwo->id, 'amount_minor' => 12000]);
        Bid::factory()->create(['auction_id' => $soldAuction->id, 'bidder_user_id' => $bidderOne->id, 'amount_minor' => 5000]);
        Bid::factory()->create(['auction_id' => $otherAuction->id, 'bidder_user_id' => User::factory()->create()->id]);

        $paidThisMonth = Order::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'paid',
            'payment_status' => 'paid',
            'paid_at' => now(),
            'hammer_price_minor' => 10000,
        ]);
        Order::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'paid',
            'payment_status' => 'paid',
            'paid_at' => now()->subMonth(),
            'hammer_price_minor' => 20000,
        ]);
        $unpaidOrder = Order::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
        ]);
        Order::factory()->create([
            'seller_id' => $otherSeller->id,
            'status' => 'paid',
            'payment_status' => 'paid',
            'paid_at' => now(),
            'hammer_price_minor' => 999999,
        ]);

        $sellerPayout = SellerPayout::factory()->create([
            'seller_id' => $seller->id,
            'status' => 'pending_approval',
            'amount_minor' => 5000,
        ]);
        SellerPayout::factory()->create(['seller_id' => $seller->id, 'status' => 'released', 'amount_minor' => 7777]);
        SellerPayout::factory()->create(['seller_id' => $otherSeller->id, 'amount_minor' => 8888]);

        Dispute::factory()->create([
            'order_id' => $unpaidOrder->id,
            'opened_by' => $unpaidOrder->buyer_user_id,
            'status' => 'open',
        ]);
        Dispute::factory()->create([
            'order_id' => $paidThisMonth->id,
            'opened_by' => $paidThisMonth->buyer_user_id,
            'status' => 'resolved',
        ]);

        return [
            'seller' => $seller,
            'publishedListing' => $publishedListing,
            'soldAuction' => $soldAuction,
            'unsoldAuction' => $unsoldAuction,
            'activeAuction' => $activeAuction,
            'sellerPayout' => $sellerPayout,
        ];
    }
}
