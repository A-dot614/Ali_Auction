<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateListingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'title' => ['sometimes', 'string', 'max:200'],
            'description' => ['sometimes', 'string', 'max:10000'],
            'condition' => ['sometimes', 'nullable', 'string', 'max:40'],
            'starting_price_minor' => ['sometimes', 'integer', 'min:1'],
            'reserve_price_minor' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'starts_at' => ['sometimes', 'date'],
            'ends_at' => ['sometimes', 'date'],
            'location_city' => ['sometimes', 'nullable', 'string', 'max:120'],
            'location_province' => ['sometimes', 'nullable', 'string', 'size:2'],
            'location_postal_prefix' => ['sometimes', 'nullable', 'string', 'max:10'],
            'shipping_available' => ['sometimes', 'boolean'],
            'pickup_available' => ['sometimes', 'boolean'],
            'shipping_cost_minor' => ['sometimes', 'integer', 'min:0'],
            'shipping_service' => ['sometimes', 'nullable', 'string', 'max:80'],
            'shipping_days' => ['sometimes', 'nullable', 'integer', 'between:1,60'],
            'returns_accepted' => ['sometimes', 'boolean'],
            'return_days' => ['sometimes', 'nullable', 'integer', 'between:1,365'],
            'return_policy' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'buy_now_price_minor' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'allow_offers' => ['sometimes', 'boolean'],
            'images' => ['sometimes', 'array', 'max:8'],
            'images.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ];
    }
}
