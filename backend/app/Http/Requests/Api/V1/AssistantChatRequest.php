<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;

class AssistantChatRequest extends FormRequest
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
        $maxMessage = max(100, (int) config('assistant.max_message_chars', 1000));

        return [
            'message' => ['required', 'string', 'min:1', 'max:'.$maxMessage],
            'page' => ['sometimes', 'nullable', 'string', 'max:200'],
        ];
    }
}
