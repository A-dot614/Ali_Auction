<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\AssistantChatRequest;
use App\Services\Assistant\AssistantService;
use Illuminate\Http\JsonResponse;

class AssistantController extends Controller
{
    public function chat(AssistantChatRequest $request, AssistantService $assistant): JsonResponse
    {
        if (! config('assistant.enabled', true)) {
            throw new DomainException('The assistant is currently unavailable.', 'ASSISTANT_DISABLED', 503);
        }

        // The marketplace assistant is available to guests; a valid bearer token
        // adds the viewer's own bids, watchlist and order summary.
        $user = $request->user('sanctum');

        $result = $assistant->reply(
            $request->string('message')->toString(),
            $user,
            $request->string('page')->toString(),
        );

        return ApiResponse::data($result);
    }
}
