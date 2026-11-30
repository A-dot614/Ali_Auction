<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Order;

final class UnconfiguredPaymentGateway implements PaymentGateway
{
    public function name(): string
    {
        return 'unconfigured';
    }

    public function createIntent(Order $order, string $idempotencyKey): array
    {
        throw new DomainException(
            'No payment provider credentials are configured. Configure PAYMENT_GATEWAY and provider keys before checkout.',
            'PAYMENT_PROVIDER_NOT_CONFIGURED',
            503,
        );
    }

    public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
    {
        throw new DomainException(
            'No payment provider credentials are configured.',
            'PAYMENT_PROVIDER_NOT_CONFIGURED',
            503,
        );
    }
}
