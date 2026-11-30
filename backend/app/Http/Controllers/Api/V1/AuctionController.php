<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\AuctionResource;
use App\Http\Resources\Api\V1\OrderResource;
use App\Models\Auction;
use App\Services\NotificationService;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AuctionController extends Controller
{
    public function __construct(
        private readonly OrderService $orders,
        private readonly NotificationService $notifications,
    ) {}

    public function buyNow(Request $request, Auction $auction): JsonResponse
    {
        $order = $this->orders->createBuyNow($auction, $request->user());

        $this->notifications->notify(
            $auction->listing->seller->user,
            'auction.buy_now',
            'Item sold with Buy It Now',
            $auction->listing->title.' was purchased for '.number_format($order->hammer_price_minor / 100, 2).' '.$order->currency.'.',
            ['order_id' => $order->id, 'auction_id' => $auction->id],
        );

        return ApiResponse::data(new OrderResource($order->load('items', 'feeLines', 'buyer', 'auction.listing', 'seller')), [], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $query = Auction::query()
            ->with([
                'listing.images',
                'listing.category',
                'listing.seller.user.profile',
            ])
            ->withCount('bids')
            ->whereHas('listing', fn ($listing) => $listing->where('status', 'published'));

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        } else {
            $query->whereIn('status', ['scheduled', 'active', 'extended']);
        }

        if ($request->boolean('live')) {
            $query->where('status', 'active')->where('starts_at', '<=', now())->where('ends_at', '>', now());
        }

        if ($request->filled('category')) {
            $query->whereHas('listing.category', fn ($category) => $category->where('slug', $request->string('category')));
        }

        if ($request->filled('q')) {
            $search = mb_strtolower(trim((string) $request->string('q')));
            $query->whereHas('listing', function ($listing) use ($search): void {
                $listing->whereRaw('LOWER(title) LIKE ?', ['%'.$search.'%'])
                    ->orWhereRaw('LOWER(description) LIKE ?', ['%'.$search.'%']);
            });
        }

        $sort = $request->string('sort')->toString();

        match ($sort) {
            'ending_soon' => $query->orderBy('ends_at'),
            'newest' => $query->orderByDesc('created_at'),
            'price_asc' => $query->orderBy('current_price_minor'),
            'price_desc' => $query->orderByDesc('current_price_minor'),
            default => $query->orderBy('ends_at'),
        };

        $perPage = min(max((int) $request->integer('per_page', 12), 1), 48);

        return ApiResponse::collection(
            AuctionResource::collection($query->paginate($perPage)->withQueryString()),
        );
    }

    public function show(Auction $auction): JsonResponse
    {
        if (! Gate::allows('view', $auction)) {
            throw DomainException::notFound();
        }

        // Closing due auctions is the scheduler's responsibility. GET requests
        // must never mutate state.
        $auction->load([
            'listing.images',
            'listing.category',
            'listing.seller.user.profile',
            'bids.bidder.profile',
        ])->loadCount('bids');

        return ApiResponse::data(new AuctionResource($auction));
    }
}
