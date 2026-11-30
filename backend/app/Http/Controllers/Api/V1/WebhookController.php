<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WebhookController extends Controller
{
    private const MAX_PAYLOAD_BYTES = 1048576;

    public function __construct(private readonly PaymentService $payments) {}

    public function handle(Request $request, string $provider): JsonResponse
    {
        $raw = $request->getContent();

        if (strlen($raw) > self::MAX_PAYLOAD_BYTES) {
            throw new DomainException('Webhook payload is too large.', 'WEBHOOK_PAYLOAD_TOO_LARGE', 413);
        }

        $event = $this->payments->ingestWebhook(
            $provider,
            $raw,
            $request->header('X-Signature') ?? $request->header('Stripe-Signature'),
            $request->header('X-Webhook-Timestamp'),
        );

        return ApiResponse::data([
            'received' => true,
            'event_id' => $event->provider_event_id,
            'status' => $event->processing_status,
        ], [], 202);
    }
}
