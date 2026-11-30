<?php

namespace App\Services;

use App\Models\Order;

/**
 * Local-only gateway used for development and demos. It never talks to a
 * payment network and must not be enabled in production: set
 * PAYMENT_GATEWAY=demo only on an isolated machine.
 */
final class DemoPaymentGateway implements PaymentGateway
{
    public function name(): string
    {
        return 'demo';
    }

    public function createIntent(Order $order, string $idempotencyKey): array
    {
        return [
            'provider_payment_id' => 'demo_'.$order->id.'_'.substr(hash('sha256', $idempotencyKey), 0, 12),
            'provider_payment_intent_id' => 'demo_pi_'.$order->id,
            'checkout_url' => rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/')
                .'/buyer/orders/'.$order->id.'?paid=1',
            'status' => 'succeeded',
        ];
    }

    public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
    {
        return [
            'id' => 'demo_re_'.substr(hash('sha256', $providerPaymentId.$idempotencyKey), 0, 12),
            'status' => 'succeeded',
        ];
    }
}
