<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SellerProfileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'store_name' => $this->store_name,
            'store_slug' => $this->store_slug,
            'seller_type' => $this->seller_type,
            'description' => $this->description,
            'verification_status' => $this->verification_status,
            'status' => $this->status,
            'display_name' => $this->whenLoaded('user', fn () => $this->user?->profile?->display_name ?? $this->user?->name),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
