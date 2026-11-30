<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuctionResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'currency' => $this->currency,
            'starting_price_minor' => $this->starting_price_minor,
            'current_price_minor' => $this->current_price_minor,
            'minimum_next_bid_minor' => $this->minimumNextBidMinor(),
            'buy_now_price_minor' => $this->buy_now_price_minor,
            'allow_offers' => (bool) $this->allow_offers,
            'has_reserve' => $this->reserve_price_minor !== null,
            'reserve_met' => $this->reserve_price_minor === null
                ? true
                : $this->current_price_minor >= $this->reserve_price_minor,
            'starts_at' => $this->starts_at?->toIso8601String(),
            'ends_at' => $this->ends_at?->toIso8601String(),
            'closed_at' => $this->closed_at?->toIso8601String(),
            'bid_count' => $this->whenCounted('bids'),
            'winning_bid_id' => $this->winning_bid_id,
            'is_open' => $this->isOpenAt(now()),
            'server_time' => now()->toIso8601String(),
            'listing' => new ListingResource($this->whenLoaded('listing')),
        ];
    }
}
