<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\Auction;
use App\Models\Offer;
use App\Models\SellerProfile;
use App\Services\NotificationService;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class OfferController extends Controller
{
    public function __construct(
        private readonly OrderService $orders,
        private readonly NotificationService $notifications,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $sellerIds = SellerProfile::where('user_id', $user->id)->pluck('id');

        $query = Offer::with([
            'auction.listing.images',
            'auction.listing.seller.user',
            'buyer:id,name',
        ])->orderByDesc('created_at');

        if (! $user->isStaff()) {
            $query->where(function ($builder) use ($user, $sellerIds): void {
                $builder->where('buyer_user_id', $user->id)
                    ->orWhereHas('auction.listing', fn ($listing) => $listing->whereIn('seller_id', $sellerIds));
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        $offers = $query->paginate(min(max($request->integer('per_page', 20), 1), 50));

        return ApiResponse::collection($offers->through(fn (Offer $offer): array => $this->payload($offer, $user->id)));
    }

    public function store(Request $request, Auction $auction): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'amount_minor' => ['required', 'integer', 'min:1'],
            'message' => ['nullable', 'string', 'max:1000'],
        ]);

        if (! $auction->allow_offers) {
            throw DomainException::unprocessable('This seller does not accept offers on this item.', 'OFFERS_DISABLED');
        }

        if (in_array($auction->status, ['closed_sold', 'closed_unsold', 'cancelled'], true)) {
            throw DomainException::conflict('This auction has ended.', 'AUCTION_ENDED');
        }

        if ($auction->listing->seller?->user_id === $user->id) {
            throw DomainException::unprocessable('You cannot make an offer on your own item.', 'OWN_ITEM');
        }

        if (Offer::where('auction_id', $auction->id)->where('buyer_user_id', $user->id)->whereIn('status', ['pending', 'countered'])->exists()) {
            throw DomainException::conflict('You already have an open offer on this item.', 'OFFER_ALREADY_OPEN');
        }

        if ($auction->hasBuyNow() && $data['amount_minor'] >= $auction->buy_now_price_minor) {
            throw DomainException::unprocessable('Your offer must be below the Buy It Now price.', 'OFFER_TOO_HIGH');
        }

        $offer = Offer::create([
            'auction_id' => $auction->id,
            'buyer_user_id' => $user->id,
            'amount_minor' => $data['amount_minor'],
            'currency' => $auction->currency,
            'status' => 'pending',
            'message' => $data['message'] ?? null,
            'expires_at' => now()->addDays(2),
        ]);

        $sellerUser = $auction->listing->seller?->user;

        if ($sellerUser !== null) {
            $this->notifications->notify(
                $sellerUser,
                'offer.received',
                'New offer received',
                $user->name.' offered on '.$auction->listing->title.'.',
                ['offer_id' => $offer->id, 'auction_id' => $auction->id],
            );
        }

        return ApiResponse::data($this->payload($offer->fresh(['auction.listing', 'buyer']), $user->id), [], 201);
    }

    public function respond(Request $request, Offer $offer): JsonResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:accept,decline,counter'],
            'counter_amount_minor' => ['required_if:action,counter', 'nullable', 'integer', 'min:1'],
        ]);

        $sellerUser = $offer->auction->listing?->seller?->user;
        $isSeller = $sellerUser?->id === $request->user()->id;

        if (! $isSeller && ! $request->user()->isStaff()) {
            throw DomainException::forbidden('Only the seller can respond to this offer.', 'FORBIDDEN');
        }

        if (! in_array($offer->status, ['pending'], true)) {
            throw DomainException::conflict('This offer can no longer be changed.', 'OFFER_NOT_OPEN');
        }

        if ($data['action'] === 'accept') {
            $order = $this->orders->createFromOffer($offer->auction, $offer);
            $offer->update([
                'status' => 'accepted',
                'responded_by' => $request->user()->id,
                'responded_at' => now(),
                'order_id' => $order->id,
            ]);
            $this->notifyBuyer($offer, 'Offer accepted', 'Your offer was accepted. Complete payment to secure the item.');
        } elseif ($data['action'] === 'decline') {
            $offer->update([
                'status' => 'declined',
                'responded_by' => $request->user()->id,
                'responded_at' => now(),
            ]);
            $this->notifyBuyer($offer, 'Offer declined', 'The seller declined your offer.');
        } else {
            $offer->update([
                'status' => 'countered',
                'counter_amount_minor' => (int) $data['counter_amount_minor'],
                'responded_by' => $request->user()->id,
                'responded_at' => now(),
            ]);
            $this->notifyBuyer($offer, 'Counter-offer received', 'The seller sent a counter-offer. Review it in your offers page.');
        }

        return ApiResponse::data($this->payload($offer->fresh(['auction.listing', 'buyer']), $request->user()->id));
    }

    public function acceptCounter(Request $request, Offer $offer): JsonResponse
    {
        if ($offer->buyer_user_id !== $request->user()->id) {
            throw DomainException::forbidden('This offer does not belong to you.', 'FORBIDDEN');
        }

        if ($offer->status !== 'countered' || $offer->counter_amount_minor === null) {
            throw DomainException::conflict('There is no counter-offer to accept.', 'NO_COUNTER_OFFER');
        }

        $offer->forceFill(['amount_minor' => $offer->counter_amount_minor])->save();
        $order = $this->orders->createFromOffer($offer->auction->refresh(), $offer);

        $offer->update([
            'status' => 'accepted',
            'responded_at' => now(),
            'order_id' => $order->id,
        ]);

        $this->notifyBuyer($offer, 'Offer accepted', 'You accepted the counter-offer. Complete payment to secure the item.');

        return ApiResponse::data($this->payload($offer->fresh(['auction.listing', 'buyer']), $request->user()->id));
    }

    public function withdraw(Request $request, Offer $offer): JsonResponse
    {
        if ($offer->buyer_user_id !== $request->user()->id) {
            throw DomainException::forbidden('This offer does not belong to you.', 'FORBIDDEN');
        }

        if (! in_array($offer->status, ['pending', 'countered'], true)) {
            throw DomainException::conflict('This offer can no longer be withdrawn.', 'OFFER_NOT_OPEN');
        }

        $offer->update(['status' => 'withdrawn', 'responded_at' => now()]);

        return ApiResponse::data($this->payload($offer->fresh(['auction.listing', 'buyer']), $request->user()->id));
    }

    private function notifyBuyer(Offer $offer, string $title, string $body): void
    {
        $this->notifications->notify(
            $offer->buyer,
            'offer.updated',
            $title,
            $body,
            ['offer_id' => $offer->id, 'auction_id' => $offer->auction_id],
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Offer $offer, int $viewerId): array
    {
        $listing = $offer->auction?->listing;

        return [
            'id' => $offer->id,
            'auction_id' => $offer->auction_id,
            'amount_minor' => $offer->amount_minor,
            'counter_amount_minor' => $offer->counter_amount_minor,
            'currency' => $offer->currency,
            'status' => $offer->status,
            'message' => $offer->message,
            'order_id' => $offer->order_id,
            'created_at' => $offer->created_at?->toIso8601String(),
            'expires_at' => $offer->expires_at?->toIso8601String(),
            'is_mine' => $offer->buyer_user_id === $viewerId,
            'buyer' => $offer->buyer ? ['id' => $offer->buyer->id, 'name' => $offer->buyer->name] : null,
            'listing' => $listing ? [
                'id' => $listing->id,
                'title' => $listing->title,
                'slug' => $listing->slug,
                'image' => $listing->images->first() ? Storage::disk('public')->url($listing->images->first()->path) : null,
            ] : null,
        ];
    }
}
