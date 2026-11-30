<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\UpdateProfileRequest;
use App\Http\Resources\Api\V1\AuctionResource;
use App\Http\Resources\Api\V1\UserResource;
use App\Models\Auction;
use App\Models\Bid;
use App\Models\Notification;
use App\Models\Order;
use App\Models\RecentlyViewedItem;
use App\Models\WatchlistItem;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class MeController extends Controller
{
    public function __construct(private readonly AuthService $auth) {}

    public function show(Request $request): JsonResponse
    {
        $user = $request->user()->load('roles.permissions', 'profile');

        return ApiResponse::data(new UserResource($user));
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $this->auth->updateProfile($request->user(), $request->validated());

        return ApiResponse::data(new UserResource($user));
    }

    public function watchlist(Request $request): JsonResponse
    {
        $auctions = Auction::query()
            ->join('watchlist_items', 'watchlist_items.auction_id', '=', 'auctions.id')
            ->where('watchlist_items.user_id', $request->user()->id)
            ->whereHas('listing', fn ($listing) => $listing->where('status', 'published'))
            ->select('auctions.*')
            ->with([
                'listing.images',
                'listing.category',
                'listing.seller.user.profile',
            ])
            ->withCount('bids')
            ->orderByDesc('watchlist_items.created_at')
            ->paginate(min(max($request->integer('per_page', 12), 1), 48))
            ->withQueryString();

        return ApiResponse::collection(AuctionResource::collection($auctions));
    }

    public function storeRecentlyViewed(Request $request, Auction $auction): JsonResponse
    {
        Gate::forUser($request->user())->authorize('view', $auction);
        Gate::forUser($request->user())->authorize('watch', $auction);

        $item = RecentlyViewedItem::updateOrCreate(
            ['user_id' => $request->user()->id, 'auction_id' => $auction->id],
            ['viewed_at' => now()],
        );

        return ApiResponse::message(
            $item->wasRecentlyCreated ? 'Auction added to recently viewed.' : 'Recently viewed auction updated.',
            [],
            $item->wasRecentlyCreated ? 201 : 200,
        );
    }

    public function recentlyViewed(Request $request): JsonResponse
    {
        $auctions = Auction::query()
            ->join('recently_viewed_items', 'recently_viewed_items.auction_id', '=', 'auctions.id')
            ->where('recently_viewed_items.user_id', $request->user()->id)
            ->whereHas('listing', fn ($listing) => $listing->where('status', 'published'))
            ->select('auctions.*')
            ->with([
                'listing.images',
                'listing.category',
                'listing.seller.user.profile',
            ])
            ->withCount('bids')
            ->orderByDesc('recently_viewed_items.viewed_at')
            ->paginate(min(max($request->integer('per_page', 12), 1), 48))
            ->withQueryString();

        return ApiResponse::collection(AuctionResource::collection($auctions));
    }

    public function destroyRecentlyViewed(Request $request): JsonResponse
    {
        $deleted = RecentlyViewedItem::where('user_id', $request->user()->id)->delete();

        return ApiResponse::message('Recently viewed items cleared.', ['deleted' => $deleted]);
    }

    public function dashboard(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $activeAuctionIds = Auction::whereIn('status', ['active', 'extended'])->pluck('id');
        $maximumBids = Bid::query()
            ->select('auction_id')
            ->selectRaw('MAX(amount_minor) as maximum_minor')
            ->whereIn('auction_id', $activeAuctionIds)
            ->groupBy('auction_id')
            ->pluck('maximum_minor', 'auction_id');

        $leadingBids = Bid::where('bidder_user_id', $userId)
            ->whereIn('auction_id', $activeAuctionIds)
            ->get(['auction_id', 'amount_minor'])
            ->filter(fn (Bid $bid): bool => (int) $bid->amount_minor === (int) ($maximumBids[$bid->auction_id] ?? -1))
            ->count();

        return ApiResponse::data([
            'active_bids' => Bid::where('bidder_user_id', $userId)->whereIn('auction_id', $activeAuctionIds)->count(),
            'leading_bids' => $leadingBids,
            'won_auctions' => Auction::where('status', 'closed_sold')
                ->whereHas('winningBid', fn ($bid) => $bid->where('bidder_user_id', $userId))
                ->count(),
            'orders_total' => Order::where('buyer_user_id', $userId)->count(),
            'orders_awaiting_payment' => Order::where('buyer_user_id', $userId)->where('payment_status', 'unpaid')->count(),
            'unread_notifications' => Notification::where('user_id', $userId)->unread()->count(),
            'watchlist_count' => WatchlistItem::where('user_id', $userId)->count(),
        ]);
    }
}
