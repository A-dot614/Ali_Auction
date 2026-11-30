<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'status' => $this->status,
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'phone' => $this->phone,
            'province_code' => $this->province_code,
            'roles' => $this->whenLoaded('roles', fn () => $this->roles->pluck('slug')->all()),
            'profile' => $this->whenLoaded('profile', fn () => [
                'display_name' => $this->profile?->display_name,
                'bio' => $this->profile?->bio,
                'avatar_path' => $this->profile?->avatar_path,
                'province_code' => $this->profile?->province_code,
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
