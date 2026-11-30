<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\SavedSearch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SavedSearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $searches = $request->user()->savedSearches()->orderByDesc('created_at')->get();

        return ApiResponse::data($searches->map(fn (SavedSearch $search): array => [
            'id' => $search->id,
            'name' => $search->name,
            'query' => $search->query,
            'notify' => $search->notify,
            'created_at' => $search->created_at?->toIso8601String(),
        ])->all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'query' => ['required', 'array'],
            'query.q' => ['nullable', 'string', 'max:120'],
            'query.category' => ['nullable', 'string', 'max:140'],
            'query.sort' => ['nullable', 'string', 'max:40'],
            'notify' => ['sometimes', 'boolean'],
        ]);

        if ($request->user()->savedSearches()->count() >= 20) {
            throw DomainException::conflict('You can keep up to 20 saved searches.', 'SAVED_SEARCH_LIMIT');
        }

        $search = $request->user()->savedSearches()->create([
            'name' => $data['name'],
            'query' => array_filter($data['query'], fn ($value) => $value !== null && $value !== ''),
            'notify' => (bool) ($data['notify'] ?? true),
        ]);

        return ApiResponse::data([
            'id' => $search->id,
            'name' => $search->name,
            'query' => $search->query,
            'notify' => $search->notify,
        ], [], 201);
    }

    public function destroy(Request $request, SavedSearch $savedSearch): JsonResponse
    {
        if ($savedSearch->user_id !== $request->user()->id) {
            throw DomainException::forbidden('This saved search does not belong to you.', 'FORBIDDEN');
        }

        $savedSearch->delete();

        return ApiResponse::message('Saved search removed.');
    }
}
