<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ListingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'condition' => $this->condition,
            'status' => $this->status,
            'currency' => $this->currency,
            'location_city' => $this->location_city,
            'location_province' => $this->location_province,
            'shipping_available' => $this->shipping_available,
            'pickup_available' => $this->pickup_available,
            'shipping_cost_minor' => $this->shipping_cost_minor,
            'shipping_service' => $this->shipping_service,
            'shipping_days' => $this->shipping_days,
            'returns_accepted' => $this->returns_accepted,
            'return_days' => $this->return_days,
            'return_policy' => $this->return_policy,
            'published_at' => $this->published_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'images' => ListingImageResource::collection($this->whenLoaded('images')),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'seller' => new SellerProfileResource($this->whenLoaded('seller')),
            'auction' => new AuctionResource($this->whenLoaded('auction')),
        ];
    }
}
