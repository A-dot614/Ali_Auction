<?php

namespace App\Services\Assistant;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\Category;
use App\Models\Listing;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Product;
use App\Models\SellerProfile;
use App\Models\User;
use App\Models\WatchlistItem;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class ProjectContext
{
    /**
     * Retrieve the marketplace snapshot and, when signed in, the viewer's own
     * activity. Results are bounded so a chat turn stays cheap and predictable.
     *
     * @return array<string, mixed>
     */
    public function build(string $message, ?User $user, string $pagePath): array
    {
        $now = now();

        $marketplace = [
            'live_auctions' => $this->liveAuctionsQuery($now)->count(),
            'ending_within_24h' => $this->liveAuctionsQuery($now)
                ->where('ends_at', '<=', (clone $now)->addDay())
                ->count(),
            'scheduled_auctions' => Auction::query()
                ->where('status', 'scheduled')
                ->where('starts_at', '>', $now)
                ->count(),
            'published_listings' => Listing::query()
                ->where('status', 'published')
                ->whereNotNull('published_at')
                ->count(),
            'categories' => Category::query()->where('is_active', true)->count(),
            'verified_sellers' => SellerProfile::query()
                ->whereIn('verification_status', ['approved', 'verified'])
                ->count(),
            'shop_products' => Product::query()->where('is_active', true)->count(),
        ];

        return [
            'marketplace' => $marketplace,
            'ending_soon' => $this->liveAuctionsQuery($now)
                ->with('listing')
                ->withCount('bids')
                ->orderBy('ends_at')
                ->limit(4)
                ->get()
                ->map(fn (Auction $auction): array => $this->auctionCard($auction))
                ->all(),
            'matched_auctions' => $this->searchAuctions($message, $now),
            'categories' => Category::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->limit(8)
                ->get(['name', 'slug'])
                ->map(fn (Category $category): array => [
                    'name' => $category->name,
                    'slug' => $category->slug,
                ])
                ->all(),
            'viewer' => $user ? $this->viewerSnapshot($user, $now) : null,
            'page' => [
                'path' => $pagePath,
                'label' => $this->pageLabel($pagePath),
            ],
            'policy' => $this->policySnapshot(),
        ];
    }

    /**
     * Strip every viewer-specific field before any content is sent to an
     * external model. Public marketplace facts only.
     *
     * @param  array<string, mixed>  $context
     * @return array<string, mixed>
     */
    public function publicForLlm(array $context): array
    {
        return [
            'marketplace' => $context['marketplace'] ?? [],
            'ending_soon' => $context['ending_soon'] ?? [],
            'matched_auctions' => $context['matched_auctions'] ?? [],
            'categories' => $context['categories'] ?? [],
            'page' => $context['page']['label'] ?? 'AliAuction.ca',
            'policy' => $context['policy'] ?? [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function viewerSnapshot(User $user, Carbon $now): array
    {
        $latestBids = Bid::query()
            ->where('bidder_user_id', $user->id)
            ->with('auction.listing')
            ->orderByDesc('accepted_at')
            ->limit(3)
            ->get()
            ->map(function (Bid $bid) use ($now): array {
                $auction = $bid->auction;
                $listing = $auction?->listing;

                return [
                    'title' => $listing?->title ?? 'Auction #'.$bid->auction_id,
                    'url' => $listing?->slug ? '/listings/'.$listing->slug : '/search',
                    'amount' => $this->money((int) $bid->amount_minor, $bid->currency),
                    'current_price' => $this->money((int) ($auction?->current_price_minor ?? 0), $auction?->currency ?? 'CAD'),
                    'status' => $auction?->status,
                    'ends_in' => $auction?->ends_at ? $this->endsIn($auction->ends_at, $now) : null,
                    'is_winning' => $auction !== null && (int) $auction->winning_bid_id === (int) $bid->id,
                ];
            })
            ->all();

        $latestOrders = Order::query()
            ->where('buyer_user_id', $user->id)
            ->latest()
            ->limit(2)
            ->get()
            ->map(fn (Order $order): array => [
                'id' => $order->id,
                'status' => $order->status,
                'payment_status' => $order->payment_status,
                'shipping_status' => $order->shipping_status,
                'total' => $this->money((int) $order->total_minor, $order->currency),
                'created_at' => $order->created_at?->toDateString(),
                'url' => '/buyer/orders/'.$order->id,
            ])
            ->all();

        return [
            'name' => $user->name,
            'display_name' => Str::before($user->name, ' '),
            'active_bids' => Bid::query()
                ->where('bidder_user_id', $user->id)
                ->whereHas('auction', fn ($query) => $query
                    ->whereIn('status', ['active', 'extended'])
                    ->where('starts_at', '<=', $now)
                    ->where('ends_at', '>', $now))
                ->distinct()
                ->count('auction_id'),
            'latest_bids' => $latestBids,
            'watchlist_count' => WatchlistItem::query()
                ->where('user_id', $user->id)
                ->count(),
            'watchlist_ending_soon' => WatchlistItem::query()
                ->where('watchlist_items.user_id', $user->id)
                ->whereHas('auction', fn ($query) => $query
                    ->whereIn('status', ['active', 'extended'])
                    ->where('ends_at', '>', $now)
                    ->where('ends_at', '<=', (clone $now)->addDay()))
                ->count(),
            'open_orders' => Order::query()
                ->where('buyer_user_id', $user->id)
                ->whereNotIn('status', ['cancelled', 'refunded', 'closed'])
                ->count(),
            'latest_orders' => $latestOrders,
            'unread_notifications' => Notification::query()
                ->where('user_id', $user->id)
                ->whereNull('read_at')
                ->count(),
            'has_seller_profile' => SellerProfile::query()->where('user_id', $user->id)->exists(),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function searchAuctions(string $message, Carbon $now): array
    {
        $terms = $this->searchTerms($message);

        if ($terms === []) {
            return [];
        }

        return Auction::query()
            ->whereIn('status', ['active', 'extended', 'scheduled'])
            ->where('ends_at', '>', $now)
            ->whereHas('listing', function ($query) use ($terms): void {
                $query->where('status', 'published')
                    ->where(function ($query) use ($terms): void {
                        foreach ($terms as $term) {
                            $query->orWhere('title', 'like', '%'.$term.'%')
                                ->orWhere('description', 'like', '%'.$term.'%');
                        }
                    });
            })
            ->with('listing')
            ->withCount('bids')
            ->orderBy('ends_at')
            ->limit(4)
            ->get()
            ->map(fn (Auction $auction): array => $this->auctionCard($auction))
            ->all();
    }

    /**
     * @return array<int, string>
     */
    private function searchTerms(string $message): array
    {
        $stopWords = [
            'find', 'search', 'show', 'me', 'looking', 'for', 'do', 'you', 'have', 'any',
            'the', 'a', 'an', 'auction', 'auctions', 'lot', 'lots', 'item', 'items',
            'please', 'what', 'whats', 'is', 'are', 'on', 'now', 'live', 'ending',
            'soon', 'about', 'tell', 'more', 'can', 'i', 'buy', 'get', 'with', 'and',
            'or', 'in', 'of', 'to', 'how', 'does', 'work', 'price', 'cost', 'current',
            'there', 'this', 'that', 'your', 'my',
        ];

        preg_match_all('/[a-z0-9]+/iu', Str::lower($message), $matches);

        $terms = array_values(array_unique(array_filter(
            $matches[0] ?? [],
            fn (string $term): bool => mb_strlen($term) >= 3 && ! in_array($term, $stopWords, true),
        )));

        return array_slice($terms, 0, 3);
    }

    private function liveAuctionsQuery(Carbon $now): Builder
    {
        return Auction::query()
            ->whereIn('status', ['active', 'extended'])
            ->where('starts_at', '<=', $now)
            ->where('ends_at', '>', $now)
            ->whereHas('listing', fn ($query) => $query->where('status', 'published'));
    }

    /**
     * @return array<string, mixed>
     */
    private function auctionCard(Auction $auction): array
    {
        $listing = $auction->listing;
        $priceMinor = $auction->current_price_minor > 0
            ? (int) $auction->current_price_minor
            : (int) $auction->starting_price_minor;

        return [
            'id' => $auction->id,
            'title' => $listing?->title ?? 'Auction #'.$auction->id,
            'url' => $listing?->slug ? '/listings/'.$listing->slug : '/search',
            'price' => $this->money($priceMinor, $auction->currency),
            'price_minor' => $priceMinor,
            'currency' => $auction->currency,
            'ends_at' => $auction->ends_at?->toIso8601String(),
            'ends_in' => $auction->ends_at ? $this->endsIn($auction->ends_at, now()) : null,
            'bids_count' => (int) ($auction->bids_count ?? 0),
            'status' => $auction->status,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function policySnapshot(): array
    {
        return [
            'currency' => 'CAD',
            'bid_increment' => $this->money((int) config('auction.bid_increment_minor', 100)),
            'require_verified_email' => (bool) config('auction.require_verified_email_to_bid', true),
            'seller_self_bidding_allowed' => (bool) config('auction.allow_seller_bidding', false),
            'proxy_bidding_enabled' => (bool) config('auction.proxy_bidding.enabled', false),
            'anti_sniping_enabled' => (bool) config('auction.anti_sniping.enabled', false),
            'fees_rules_approved' => (bool) config('auction.fees.rules_approved', false),
            'buyer_premium_percent' => round(((int) config('auction.fees.buyer_premium_basis_points', 0)) / 100, 2),
            'platform_commission_percent' => round(((int) config('auction.fees.commission_basis_points', 0)) / 100, 2),
            'payment_gateway' => (string) config('payments.gateway', 'unconfigured'),
            'payout_release_approved' => (bool) config('payments.payout_release_approved', false),
            'mfa_enabled' => (bool) config('mfa.enabled', false),
            'mfa_enforced_roles' => array_values(config('mfa.enforced_roles', [])),
        ];
    }

    private function pageLabel(string $path): string
    {
        $path = '/'.ltrim(parse_url($path, PHP_URL_PATH) ?: '', '/');

        return match (true) {
            $path === '/' => 'Home',
            str_starts_with($path, '/search') => 'Auction search',
            str_starts_with($path, '/listings/') => 'Listing detail',
            str_starts_with($path, '/categories') => 'Categories',
            str_starts_with($path, '/seller') => 'Seller workspace',
            str_starts_with($path, '/buyer') => 'Buyer workspace',
            str_starts_with($path, '/admin') => 'Admin console',
            str_starts_with($path, '/account') => 'Account settings',
            str_starts_with($path, '/shop') => 'Collector shop',
            str_starts_with($path, '/cart') => 'Cart',
            str_starts_with($path, '/help') => 'Help centre',
            str_starts_with($path, '/how-it-works') => 'How it works',
            str_starts_with($path, '/fees-protection') => 'Fees & protection',
            str_starts_with($path, '/dispute-policy') => 'Dispute policy',
            default => 'AliAuction.ca',
        };
    }

    private function endsIn(\DateTimeInterface $endsAt, \DateTimeInterface $now): string
    {
        $minutes = (int) floor(($endsAt->getTimestamp() - $now->getTimestamp()) / 60);

        if ($minutes <= 0) {
            return 'ending now';
        }

        if ($minutes < 60) {
            return $minutes.'m left';
        }

        $hours = intdiv($minutes, 60);

        if ($hours < 24) {
            return $hours.'h left';
        }

        $days = intdiv($hours, 24);
        $remainingHours = $hours % 24;

        return $remainingHours > 0 ? "{$days}d {$remainingHours}h left" : "{$days}d left";
    }

    public function money(int $minor, ?string $currency = 'CAD'): string
    {
        return strtoupper($currency ?: 'CAD').' $'.number_format($minor / 100, 2, '.', ',');
    }
}
