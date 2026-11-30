<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $isBuyer = $request->user()?->id === $this->buyer_user_id;
        $isStaff = $request->user()?->isStaff() ?? false;

        return [
            'id' => $this->id,
            'tracking_reference' => $this->tracking_reference,
            'status' => $this->status,
            'payment_status' => $this->payment_status,
            'shipping_status' => $this->shipping_status,
            'currency' => $this->currency,
            'hammer_price_minor' => $this->hammer_price_minor,
            'subtotal_minor' => $this->subtotal_minor,
            'discount_minor' => (int) $this->discount_minor,
            'coupon_code' => $this->coupon_code,
            'total_minor' => $this->total_minor,
            'paid_at' => $this->paid_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'title' => $item->title_snapshot,
                'unit_price_minor' => $item->unit_price_minor,
                'quantity' => $item->quantity,
            ])->all()),
            'fee_lines' => $this->whenLoaded('feeLines', fn () => $this->feeLines->map(fn ($fee) => [
                'fee_code' => $fee->fee_code,
                'description' => $fee->description,
                'amount_minor' => $fee->amount_minor,
            ])->all()),
            'auction' => new AuctionResource($this->whenLoaded('auction')),
            'buyer' => new UserResource($this->whenLoaded('buyer')),
            'seller' => new SellerProfileResource($this->whenLoaded('seller')),
            'has_feedback' => $this->whenLoaded('feedback', fn () => $this->feedback !== null),
            'shipping_address_snapshot' => ($isBuyer || $isStaff) ? $this->shipping_address_snapshot : null,
        ];
    }
}
