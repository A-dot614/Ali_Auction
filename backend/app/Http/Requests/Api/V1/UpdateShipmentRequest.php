<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class UpdateShipmentRequest extends FormRequest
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
            'carrier' => ['sometimes', 'string', 'max:80'],
            'tracking_number' => ['sometimes', 'nullable', 'string', 'max:120'],
            'status' => ['sometimes', 'in:pending,packed,shipped,in_transit,delivered'],
            'label_path' => ['sometimes', 'nullable', 'string', 'max:255'],
        ];
    }
}
