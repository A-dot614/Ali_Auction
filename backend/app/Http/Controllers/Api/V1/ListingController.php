<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StoreListingMediaRequest;
use App\Http\Requests\Api\V1\StoreListingRequest;
use App\Http\Requests\Api\V1\UpdateListingRequest;
use App\Http\Resources\Api\V1\ListingResource;
use App\Models\Listing;
use App\Services\ListingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ListingController extends Controller
{
    public function __construct(private readonly ListingService $listings) {}

    public function index(Request $request): JsonResponse
    {
        $query = Listing::query()
            ->with(['images', 'category', 'seller.user.profile', 'auction']);

        if ($request->boolean('mine')) {
            $sellerId = $request->user()?->sellerProfile?->id;

            if ($sellerId === null) {
                throw DomainException::forbidden('A seller profile is required.', 'SELLER_PROFILE_REQUIRED');
            }

            $query->where('listings.seller_id', $sellerId);
        } else {
            $query->published()
                ->whereHas('auction', fn ($auction) => $auction->whereNotIn('status', ['cancelled']));
        }

        if ($request->filled('q')) {
            $search = mb_strtolower(trim((string) $request->string('q')));
            $query->where(function ($builder) use ($search): void {
                $builder->whereRaw('LOWER(listings.title) LIKE ?', ['%'.$search.'%'])
                    ->orWhereRaw('LOWER(listings.description) LIKE ?', ['%'.$search.'%']);
            });
        }

        if ($request->filled('category')) {
            $query->whereHas('category', fn ($category) => $category->where('slug', $request->string('category')));
        }

        if ($request->filled('status')) {
            $query->where('listings.status', $request->string('status'));
        }

        if ($request->boolean('featured')) {
            $query->orderByDesc('listings.published_at');
        }

        $sort = $request->string('sort')->toString();

        match ($sort) {
            'price_asc' => $query->join('auctions', 'auctions.listing_id', '=', 'listings.id')
                ->select('listings.*')
                ->orderBy('auctions.current_price_minor'),
            'price_desc' => $query->join('auctions', 'auctions.listing_id', '=', 'listings.id')
                ->select('listings.*')
                ->orderByDesc('auctions.current_price_minor'),
            'ending_soon' => $query->join('auctions', 'auctions.listing_id', '=', 'listings.id')
                ->select('listings.*')
                ->orderBy('auctions.ends_at'),
            default => $query->orderByDesc('listings.published_at')->orderByDesc('listings.id'),
        };

        $perPage = min(max((int) $request->integer('per_page', 12), 1), 48);

        return ApiResponse::collection(
            ListingResource::collection($query->paginate($perPage)->withQueryString()),
        );
    }

    public function show(Listing $listing): JsonResponse
    {
        if ($listing->status !== 'published') {
            $user = request()->user();

            if ($user === null || ! Gate::forUser($user)->allows('update', $listing)) {
                throw DomainException::notFound('Listing not found.', 'LISTING_NOT_PUBLISHED');
            }
        }

        return ApiResponse::data(new ListingResource(
            $listing->load(['images', 'category', 'seller.user.profile', 'auction.bids.bidder.profile']),
        ));
    }

    public function store(StoreListingRequest $request): JsonResponse
    {
        $seller = $request->user()->sellerProfile;

        if ($seller === null) {
            throw DomainException::forbidden('A seller profile is required.', 'SELLER_PROFILE_REQUIRED');
        }

        $data = $request->validated();
        $listing = $this->listings->create(
            $seller,
            $data,
            (bool) ($data['submit_for_review'] ?? false),
        );

        return ApiResponse::data(new ListingResource($listing), [], 201);
    }

    public function update(UpdateListingRequest $request, Listing $listing): JsonResponse
    {
        $this->authorize('update', $listing);

        return ApiResponse::data(
            new ListingResource($this->listings->update($listing, $request->validated())),
        );
    }

    public function submitForReview(Listing $listing): JsonResponse
    {
        $this->authorize('submitForReview', $listing);

        return ApiResponse::data(new ListingResource($this->listings->submitForReview($listing)));
    }

    public function storeMedia(StoreListingMediaRequest $request, Listing $listing): JsonResponse
    {
        $this->authorize('storeMedia', $listing);

        $data = $request->validated();
        $listing = $this->listings->addImages($listing, $data['images']);

        return ApiResponse::data(new ListingResource($listing), [], 201);
    }
}
