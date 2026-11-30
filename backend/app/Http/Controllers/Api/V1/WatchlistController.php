<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\Auction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class WatchlistController extends Controller
{
    public function store(Request $request, Auction $auction): JsonResponse
    {
        Gate::forUser($request->user())->authorize('view', $auction);
        Gate::forUser($request->user())->authorize('watch', $auction);

        $request->user()->watchlist()->syncWithoutDetaching([$auction->id]);

        return ApiResponse::message('Auction added to your watchlist.', [], 201);
    }

    public function destroy(Request $request, Auction $auction): JsonResponse
    {
        $request->user()->watchlist()->detach($auction->id);

        return ApiResponse::message('Auction removed from your watchlist.');
    }
}
