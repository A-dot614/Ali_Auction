<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreListingRequest extends FormRequest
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
        return array_merge($this->baseRules(), [
            'images' => ['required', 'array', 'min:1', 'max:8'],
            'images.*' => ['file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'submit_for_review' => ['sometimes', 'boolean'],
        ]);
    }

    /**
     * @return array<\Closure(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->isNotEmpty()) {
                    return;
                }

                if ($this->filled('reserve_price_minor')
                    && $this->integer('reserve_price_minor') < $this->integer('starting_price_minor')) {
                    $validator->errors()->add('reserve_price_minor', 'Reserve must not be below the starting price.');
                }

                if ($this->filled('buy_now_price_minor')
                    && $this->integer('buy_now_price_minor') <= $this->integer('starting_price_minor')) {
                    $validator->errors()->add('buy_now_price_minor', 'Buy It Now must be above the starting price.');
                }
            },
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function baseRules(): array
    {
        return [
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:200'],
            'description' => ['required', 'string', 'max:10000'],
            'condition' => ['nullable', 'string', 'max:40'],
            'starting_price_minor' => ['required', 'integer', 'min:1'],
            'reserve_price_minor' => ['nullable', 'integer', 'min:1'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'location_city' => ['nullable', 'string', 'max:120'],
            'location_province' => ['nullable', 'string', 'size:2'],
            'location_postal_prefix' => ['nullable', 'string', 'max:10'],
            'shipping_available' => ['sometimes', 'boolean'],
            'pickup_available' => ['sometimes', 'boolean'],
            'shipping_cost_minor' => ['nullable', 'integer', 'min:0'],
            'shipping_service' => ['nullable', 'string', 'max:80'],
            'shipping_days' => ['nullable', 'integer', 'between:1,60'],
            'returns_accepted' => ['sometimes', 'boolean'],
            'return_days' => ['nullable', 'integer', 'between:1,365'],
            'return_policy' => ['nullable', 'string', 'max:2000'],
            'buy_now_price_minor' => ['nullable', 'integer', 'min:1'],
            'allow_offers' => ['sometimes', 'boolean'],
        ];
    }
}
