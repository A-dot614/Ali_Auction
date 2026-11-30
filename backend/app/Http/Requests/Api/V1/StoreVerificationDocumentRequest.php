<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVerificationDocumentRequest extends FormRequest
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
        /** @var list<string> $allowedMimes */
        $allowedMimes = config('kyc.allowed_mimes', ['pdf', 'jpeg', 'png']);

        return [
            'document_type' => ['required', 'string', Rule::in(config('kyc.document_types', []))],
            'file' => [
                'required',
                'file',
                'mimes:'.implode(',', $allowedMimes),
                'max:'.(int) config('kyc.max_file_size_kb', 5120),
            ],
        ];
    }
}
