<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BidResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount_minor' => $this->amount_minor,
            'currency' => $this->currency,
            'bid_type' => $this->bid_type,
            'accepted_at' => $this->accepted_at?->toIso8601String(),
            'bidder' => [
                'id' => $this->bidder_user_id,
                'display_name' => $this->whenLoaded('bidder', fn () => $this->bidder?->profile?->display_name ?? $this->bidder?->name ?? 'Bidder'),
            ],
            'is_mine' => $request->user()?->id === $this->bidder_user_id,
        ];
    }
}
