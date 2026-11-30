<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\OrderResource;
use App\Http\Resources\Api\V1\ShipmentResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Order::query()
            ->with(['auction.listing.images', 'seller', 'buyer'])
            ->orderByDesc('created_at');

        if ($user->hasRole('seller')) {
            $query->where(function ($builder) use ($user): void {
                $builder->where('buyer_user_id', $user->id)
                    ->orWhere('seller_id', $user->sellerProfile?->id);
            });
        } elseif (! $user->isStaff()) {
            $query->where('buyer_user_id', $user->id);
        }

        return ApiResponse::collection(
            OrderResource::collection($query->paginate(min(max($request->integer('per_page', 15), 1), 50))),
        );
    }

    public function show(Order $order): JsonResponse
    {
        $this->authorize('view', $order);

        return ApiResponse::data(new OrderResource(
            $order->load(['auction.listing.images', 'items', 'feeLines', 'seller', 'buyer', 'shipments']),
        ));
    }

    public function shipments(Order $order): JsonResponse
    {
        $this->authorize('shipments', $order);

        return ApiResponse::collection(
            ShipmentResource::collection(
                $order->shipments()->orderByDesc('created_at')->paginate(20),
            ),
        );
    }
}
