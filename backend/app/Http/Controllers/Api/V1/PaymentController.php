<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\CheckoutRequest;
use App\Http\Requests\Api\V1\ProcessRefundRequest;
use App\Http\Resources\Api\V1\PaymentResource;
use App\Http\Resources\Api\V1\RefundResource;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function init(CheckoutRequest $request, Order $order): JsonResponse
    {
        $this->authorize('checkout', $order);

        $data = $request->validated();
        $key = $data['idempotency_key'] ?? (string) Str::uuid();

        $result = $this->payments->initPayment(
            $order,
            $key,
            isset($data['payment_method_id']) ? (int) $data['payment_method_id'] : null,
            $data['coupon_code'] ?? null,
        );

        return ApiResponse::data(new PaymentResource($result['payment']), [
            'checkout_url' => $result['checkout_url'],
        ], 201);
    }

    public function refund(ProcessRefundRequest $request, PaymentTransaction $payment): JsonResponse
    {
        Gate::authorize('refunds.issue');

        $data = $request->validated();
        $result = $this->payments->refund(
            $payment,
            $data['amount_minor'],
            $data['reason'],
            $data['idempotency_key'],
        );

        return ApiResponse::data([
            'refund' => new RefundResource($result['refund']),
        ], [], 201);
    }
}
