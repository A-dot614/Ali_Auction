<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', 'max:128', Password::min(8)->letters()->numbers()->max(128)],
            'phone' => ['nullable', 'string', 'max:32'],
            'province_code' => ['nullable', 'string', 'size:2'],
            'account_type' => ['sometimes', 'in:buyer,seller'],
            'store_name' => ['nullable', 'string', 'max:160'],
        ];
    }
}
