<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\SellerFeedback;
use App\Models\SellerProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SellerFeedbackController extends Controller
{
    public function store(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($order->buyer_user_id !== $request->user()->id) {
            throw DomainException::forbidden('Only the buyer can leave feedback.', 'FORBIDDEN');
        }

        if (! in_array($order->status, ['paid', 'shipped', 'completed'], true) && $order->payment_status !== 'paid') {
            throw DomainException::conflict('Feedback is available after payment.', 'ORDER_NOT_PAID');
        }

        if (SellerFeedback::where('order_id', $order->id)->exists()) {
            throw DomainException::conflict('Feedback has already been left for this order.', 'FEEDBACK_EXISTS');
        }

        $feedback = SellerFeedback::create([
            'order_id' => $order->id,
            'seller_id' => $order->seller_id,
            'buyer_user_id' => $request->user()->id,
            'rating' => (int) $data['rating'],
            'comment' => $data['comment'] ?? null,
        ]);

        return ApiResponse::data([
            'id' => $feedback->id,
            'rating' => $feedback->rating,
            'comment' => $feedback->comment,
        ], [], 201);
    }

    public function index(SellerProfile $seller): JsonResponse
    {
        $feedback = SellerFeedback::with('buyer:id,name')
            ->where('seller_id', $seller->id)
            ->orderByDesc('created_at')
            ->limit(50)
            ->get();

        $average = (float) (SellerFeedback::where('seller_id', $seller->id)->avg('rating') ?? 0);
        $count = SellerFeedback::where('seller_id', $seller->id)->count();

        return ApiResponse::data([
            'average' => round($average, 2),
            'count' => $count,
            'items' => $feedback->map(fn (SellerFeedback $item): array => [
                'id' => $item->id,
                'rating' => $item->rating,
                'comment' => $item->comment,
                'buyer' => $item->buyer?->name,
                'created_at' => $item->created_at?->toIso8601String(),
            ])->all(),
        ]);
    }
}
