<?php

namespace App\Services;

use App\Models\Order;

interface PaymentGateway
{
    public function name(): string;

    /**
     * `provider_payment_id` remains the Checkout Session ID. Gateways that also
     * expose a provider PaymentIntent ID return it in `provider_payment_intent_id`.
     *
     * @return array{provider_payment_id: string, provider_payment_intent_id?: string|null, checkout_url: string, status: string}
     */
    public function createIntent(Order $order, string $idempotencyKey): array;

    /**
     * @return array{id: string, status: string}
     */
    public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array;
}
