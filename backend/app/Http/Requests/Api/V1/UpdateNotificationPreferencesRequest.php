<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateNotificationPreferencesRequest extends FormRequest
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
            'email_enabled' => ['sometimes', 'boolean'],
            'outbid' => ['sometimes', 'boolean'],
            'auction_result' => ['sometimes', 'boolean'],
            'auction_extended' => ['sometimes', 'boolean'],
            'payment' => ['sometimes', 'boolean'],
            'shipping' => ['sometimes', 'boolean'],
            'dispute' => ['sometimes', 'boolean'],
            'marketing' => ['sometimes', 'boolean'],
        ];
    }
}
