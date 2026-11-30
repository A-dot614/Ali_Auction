<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreBidRequest;
use App\Http\Requests\Api\V1\StoreProxyBidRequest;
use App\Http\Resources\Api\V1\AuctionResource;
use App\Http\Resources\Api\V1\BidResource;
use App\Models\Auction;
use App\Models\Bid;
use App\Services\AuctionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class BidController extends Controller
{
    public function __construct(private readonly AuctionService $auctions) {}

    public function index(Auction $auction): JsonResponse
    {
        if (! Gate::allows('view', $auction)) {
            throw DomainException::notFound();
        }

        $bids = $auction->bids()
            ->with('bidder.profile')
            ->orderByDesc('amount_minor')
            ->orderBy('accepted_at')
            ->paginate(min(max(request()->integer('per_page', 20), 1), 100));

        return ApiResponse::collection(BidResource::collection($bids));
    }

    public function mine(): JsonResponse
    {
        $bids = Bid::where('bidder_user_id', request()->user()->id)
            ->with('auction.listing')
            ->orderByDesc('accepted_at')
            ->orderByDesc('id')
            ->paginate(min(max(request()->integer('per_page', 20), 1), 100))
            ->through(fn (Bid $bid): array => [
                'id' => $bid->id,
                'amount_minor' => $bid->amount_minor,
                'currency' => $bid->currency,
                'bid_type' => $bid->bid_type,
                'accepted_at' => $bid->accepted_at?->toIso8601String(),
                'auction_id' => $bid->auction_id,
                'auction_status' => $bid->auction?->status,
                'listing_title' => $bid->auction?->listing?->title,
                'listing_slug' => $bid->auction?->listing?->slug,
                'is_leading' => $bid->auction?->winning_bid_id === $bid->id
                    || ($bid->auction !== null
                        && in_array($bid->auction->status, ['active', 'extended'], true)
                        && $bid->auction->current_price_minor === $bid->amount_minor),
            ]);

        return ApiResponse::collection($bids);
    }

    public function store(StoreBidRequest $request, Auction $auction): JsonResponse
    {
        $user = $request->user();

        if (! Gate::forUser($user)->allows('bid', $auction)) {
            throw DomainException::forbidden('You are not eligible to bid on this auction.', 'BIDDER_NOT_ELIGIBLE');
        }

        $data = $request->validated();
        $result = $this->auctions->placeBid(
            $auction,
            $user,
            $data['amount_minor'],
            $data['idempotency_key'],
            $data['currency'],
        );

        return ApiResponse::data([
            'accepted' => true,
            'bid' => new BidResource($result['bid']),
            'auction' => new AuctionResource($result['auction']),
        ], [], 201);
    }

    public function proxyBid(StoreProxyBidRequest $request, Auction $auction): JsonResponse
    {
        $user = $request->user();

        if (! Gate::forUser($user)->allows('bid', $auction)) {
            throw DomainException::forbidden('You are not eligible to bid on this auction.', 'BIDDER_NOT_ELIGIBLE');
        }

        $data = $request->validated();
        $result = $this->auctions->placeProxyBid(
            $auction,
            $user,
            $data['maximum_minor'],
            $data['idempotency_key'],
            $data['currency'],
        );

        return ApiResponse::data([
            'accepted' => true,
            'bid' => $result['bid'] === null ? null : new BidResource($result['bid']),
            'auction' => new AuctionResource($result['auction']),
        ], [], 201);
    }
}
