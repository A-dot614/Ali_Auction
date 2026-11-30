<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\AuctionResource;
use App\Http\Resources\Api\V1\ListingResource;
use App\Http\Resources\Api\V1\OrderResource;
use App\Models\Auction;
use App\Models\Listing;
use App\Models\Order;
use App\Models\SellerPayout;
use App\Models\SellerProfile;
use App\Services\SellerAnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerController extends Controller
{
    public function __construct(private readonly SellerAnalyticsService $analytics) {}

    public function dashboard(Request $request): JsonResponse
    {
        return ApiResponse::data($this->analytics->dashboard($this->seller($request)));
    }

    public function analytics(Request $request): JsonResponse
    {
        return ApiResponse::data($this->analytics->analytics($this->seller($request)));
    }

    /**
     * Listings owned by the authenticated seller, including drafts and listings
     * awaiting review. Public listing search never returns unpublished rows.
     */
    public function listings(Request $request): JsonResponse
    {
        $seller = $this->seller($request);

        $query = Listing::query()
            ->with(['images', 'category', 'auction'])
            ->where('seller_id', $seller->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('q')) {
            $search = mb_strtolower(trim((string) $request->string('q')));
            $query->whereRaw('LOWER(title) LIKE ?', ['%'.$search.'%']);
        }

        return ApiResponse::collection(
            ListingResource::collection(
                $query->paginate(min(max($request->integer('per_page', 20), 1), 48))->withQueryString(),
            ),
        );
    }

    public function orders(Request $request): JsonResponse
    {
        $seller = $this->seller($request);
        $orders = Order::where('seller_id', $seller->id)
            ->with(['auction.listing.images', 'seller', 'buyer', 'items', 'feeLines'])
            ->orderByDesc('created_at')
            ->paginate(min(max($request->integer('per_page', 15), 1), 50))
            ->withQueryString();

        return ApiResponse::collection(OrderResource::collection($orders));
    }

    public function auctions(Request $request): JsonResponse
    {
        $seller = $this->seller($request);
        $query = Auction::whereHas('listing', fn ($listing) => $listing->where('seller_id', $seller->id))
            ->with([
                'listing.images',
                'listing.category',
                'listing.seller.user.profile',
            ])
            ->withCount('bids')
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return ApiResponse::collection(
            AuctionResource::collection(
                $query->paginate(min(max($request->integer('per_page', 12), 1), 48))->withQueryString(),
            ),
        );
    }

    public function payouts(Request $request): JsonResponse
    {
        $payouts = SellerPayout::where('seller_id', $this->seller($request)->id)
            ->orderByDesc('created_at')
            ->paginate(20)
            ->through(fn (SellerPayout $payout) => [
                'amount_minor' => (int) $payout->amount_minor,
                'status' => $payout->status,
                'created_at' => $payout->created_at?->toIso8601String(),
            ]);

        return ApiResponse::collection($payouts);
    }

    private function seller(Request $request): SellerProfile
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::notFound('No seller profile found.', 'SELLER_PROFILE_NOT_FOUND');
        }

        return $seller;
    }
}
