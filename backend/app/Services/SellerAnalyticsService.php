<?php

namespace App\Services;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\Dispute;
use App\Models\Listing;
use App\Models\Order;
use App\Models\SellerPayout;
use App\Models\SellerProfile;

class SellerAnalyticsService
{
    /**
     * @return array<string, int>
     */
    public function dashboard(SellerProfile $seller): array
    {
        $sellerId = $seller->id;
        $auctions = Auction::whereHas('listing', fn ($listing) => $listing->where('seller_id', $sellerId));
        $bids = Bid::whereHas('auction.listing', fn ($listing) => $listing->where('seller_id', $sellerId));
        $orders = Order::where('seller_id', $sellerId);

        return [
            'listings_total' => Listing::where('seller_id', $sellerId)->count(),
            'listings_published' => Listing::where('seller_id', $sellerId)->where('status', 'published')->count(),
            'listings_pending_review' => Listing::where('seller_id', $sellerId)->where('status', 'pending_review')->count(),
            'auctions_active' => (clone $auctions)->whereIn('status', ['active', 'extended'])->count(),
            'auctions_ended' => (clone $auctions)->whereIn('status', ['closed_sold', 'closed_unsold'])->count(),
            'auctions_sold' => (clone $auctions)->where('status', 'closed_sold')->count(),
            'bids_received' => (clone $bids)->count(),
            'unique_bidders' => (clone $bids)->distinct('bidder_user_id')->count('bidder_user_id'),
            'orders_total' => (clone $orders)->count(),
            'gmv_minor' => (int) (clone $orders)->where('payment_status', 'paid')->sum('hammer_price_minor'),
            'pending_payout_minor' => (int) SellerPayout::where('seller_id', $sellerId)
                ->where('status', 'pending_approval')
                ->sum('amount_minor'),
            'open_disputes' => Dispute::whereHas('order', fn ($order) => $order->where('seller_id', $sellerId))
                ->whereIn('status', ['open', 'in_review'])
                ->count(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function analytics(SellerProfile $seller): array
    {
        $metrics = $this->dashboard($seller);
        $ended = (int) $metrics['auctions_ended'];

        return array_merge($metrics, [
            'sell_through_rate' => $ended === 0 ? 0 : round((int) $metrics['auctions_sold'] / $ended, 4),
            'sales_by_month' => $this->salesByMonth($seller),
            'top_listings' => $this->topListings($seller),
        ]);
    }

    /**
     * @return array<int, array{month: string, orders: int, gmv_minor: int}>
     */
    private function salesByMonth(SellerProfile $seller): array
    {
        $monthly = [];
        $orders = Order::where('seller_id', $seller->id)
            ->where('payment_status', 'paid')
            ->whereNotNull('paid_at')
            ->orderBy('paid_at')
            ->get(['paid_at', 'hammer_price_minor']);

        foreach ($orders as $order) {
            $month = $order->paid_at?->format('Y-m');

            if ($month === null) {
                continue;
            }

            $monthly[$month] ??= ['month' => $month, 'orders' => 0, 'gmv_minor' => 0];
            $monthly[$month]['orders']++;
            $monthly[$month]['gmv_minor'] += (int) $order->hammer_price_minor;
        }

        return array_values($monthly);
    }

    /**
     * @return array<int, array{listing_id: int, title: string|null, bid_count: int, hammer_price_minor: int}>
     */
    private function topListings(SellerProfile $seller): array
    {
        $auctions = Auction::whereHas('listing', fn ($listing) => $listing->where('seller_id', $seller->id))
            ->with(['listing', 'order'])
            ->withCount('bids')
            ->orderByDesc('bids_count')
            ->orderBy('id')
            ->limit(5)
            ->get();

        return $auctions->map(fn (Auction $auction): array => [
            'listing_id' => $auction->listing_id,
            'title' => $auction->listing?->title,
            'status' => $auction->status,
            'bid_count' => (int) $auction->bids_count,
            'current_price_minor' => (int) $auction->current_price_minor,
            'hammer_price_minor' => (int) ($auction->order?->hammer_price_minor ?? 0),
        ])->all();
    }
}
