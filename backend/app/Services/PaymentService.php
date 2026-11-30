<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Jobs\ProcessPaymentWebhook;
use App\Models\Order;
use App\Models\PaymentMethod;
use App\Models\PaymentTransaction;
use App\Models\Refund;
use App\Models\WebhookEvent;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

class PaymentService
{
    public function __construct(
        private readonly PaymentGateway $gateway,
        private readonly OrderService $orders,
        private readonly NotificationService $notifications,
        private readonly AuditService $audit,
        private readonly LedgerService $ledger,
        private readonly CouponService $coupons,
    ) {}

    /**
     * @return array{payment: PaymentTransaction, checkout_url: string}
     */
    public function initPayment(
        Order $order,
        string $idempotencyKey,
        ?int $paymentMethodId = null,
        ?string $couponCode = null,
    ): array {
        if ($order->buyer_user_id !== auth()->id() && ! auth()->user()?->hasPermission('payments.manage')) {
            throw DomainException::forbidden('Only the buyer can start checkout.', 'FORBIDDEN');
        }

        if ($order->payment_status === 'paid') {
            throw DomainException::conflict('This order is already paid.', 'ORDER_ALREADY_PAID');
        }

        $paymentMethod = null;

        if ($paymentMethodId !== null) {
            $paymentMethod = PaymentMethod::whereKey($paymentMethodId)
                ->where('user_id', $order->buyer_user_id)
                ->first();

            if ($paymentMethod === null) {
                throw DomainException::forbidden('This payment method is not available for this order.', 'INVALID_PAYMENT_METHOD');
            }

            if ($paymentMethod->isExpired()) {
                throw DomainException::unprocessable('This card has expired.', 'PAYMENT_METHOD_EXPIRED');
            }
        }

        // Keys are scoped to the authenticated buyer and order so one user
        // cannot claim a key that belongs to another checkout.
        $scopedKey = sprintf('%d:%d:%s', auth()->id(), $order->id, $idempotencyKey);
        $existing = PaymentTransaction::where('idempotency_key', $scopedKey)->first();

        if ($existing !== null) {
            if ($existing->order_id !== $order->id) {
                throw new DomainException('This idempotency key was already used.', 'IDEMPOTENCY_CONFLICT', 409);
            }

            return ['payment' => $existing, 'checkout_url' => $existing->checkout_url ?? ''];
        }

        if (is_string($couponCode) && trim($couponCode) !== '') {
            $order = $this->coupons->apply($order->refresh(), $couponCode);
        }

        try {
            $intent = $this->gateway->createIntent($order, $scopedKey);
            $providerPaymentIntentId = $intent['provider_payment_intent_id'] ?? null;

            $payment = PaymentTransaction::create([
                'order_id' => $order->id,
                'payment_method_id' => $paymentMethod?->id,
                'provider' => $this->gateway->name(),
                'provider_payment_id' => $intent['provider_payment_id'],
                'provider_payment_intent_id' => is_string($providerPaymentIntentId) && $providerPaymentIntentId !== ''
                    ? $providerPaymentIntentId
                    : null,
                'status' => $intent['status'],
                'amount_minor' => $order->total_minor,
                'currency' => $order->currency,
                'idempotency_key' => $scopedKey,
                'checkout_url' => $intent['checkout_url'],
            ]);
        } catch (QueryException $exception) {
            $payment = PaymentTransaction::where('idempotency_key', $scopedKey)->first();

            if ($payment === null) {
                throw $exception;
            }

            return ['payment' => $payment, 'checkout_url' => $payment->checkout_url ?? ''];
        }

        $this->audit->record('payment.intent_created', 'payment_transaction', (string) $payment->id, [
            'order_id' => $order->id,
        ]);

        if ($this->gateway->name() === 'demo') {
            $this->captureDemoPayment($payment);
        }

        return ['payment' => $payment, 'checkout_url' => $intent['checkout_url']];
    }

    /**
     * Local demo capture: mirrors the successful webhook path without a
     * provider round trip. Only reachable when the demo gateway is bound.
     */
    private function captureDemoPayment(PaymentTransaction $payment): void
    {
        if ($payment->status === 'captured') {
            return;
        }

        $payment->update([
            'status' => 'captured',
            'captured_at' => now(),
        ]);

        $this->ledger->recordCapture($payment);
        $this->orders->markPaid($payment->order, $payment->amount_minor);

        $this->notifications->notify(
            $payment->order->buyer,
            'payment.captured',
            'Payment received',
            'Your payment for order '.$payment->order->tracking_reference.' was confirmed.',
            ['order_id' => $payment->order_id],
        );
    }

    /**
     * Issue a refund against a captured payment. The payment row is locked so
     * two refunds with different keys cannot both pass the capture check.
     * Provider calls remain idempotent through the scoped idempotency key.
     *
     * @return array{refund: Refund}
     */
    public function refund(PaymentTransaction $payment, int $amountMinor, string $reason, string $idempotencyKey): array
    {
        if ($amountMinor <= 0) {
            throw DomainException::unprocessable('Refund amount must be positive.', 'INVALID_REFUND_AMOUNT');
        }

        return DB::transaction(function () use ($payment, $amountMinor, $reason, $idempotencyKey): array {
            /** @var PaymentTransaction $locked */
            $locked = PaymentTransaction::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($locked->status !== 'captured' || $locked->captured_at === null) {
                throw DomainException::conflict('Only a captured payment can be refunded.', 'PAYMENT_NOT_CAPTURED');
            }

            $refunded = (int) Refund::where('payment_transaction_id', $locked->id)
                ->whereIn('status', ['succeeded', 'pending'])
                ->sum('amount_minor');

            if ($refunded + $amountMinor > $locked->amount_minor) {
                throw DomainException::unprocessable('Refund total cannot exceed the captured amount.', 'REFUND_EXCEEDS_CAPTURED');
            }

            $scopedKey = sprintf('%d:%s', $locked->id, $idempotencyKey);
            $existing = Refund::where('idempotency_key', $scopedKey)->first();

            if ($existing !== null) {
                return ['refund' => $existing];
            }

            // Stripe refunds require a PaymentIntent ID. Legacy rows only have
            // the Checkout Session ID, so fall back to it when necessary.
            $providerPaymentReference = is_string($locked->provider_payment_intent_id) && $locked->provider_payment_intent_id !== ''
                ? $locked->provider_payment_intent_id
                : (string) $locked->provider_payment_id;

            try {
                $providerRefund = $this->gateway->refund(
                    $providerPaymentReference,
                    $amountMinor,
                    $scopedKey,
                );

                $providerRefundId = $providerRefund['id'] ?? '';

                // Wrap insert in a savepoint so a unique-constraint race does not
                // abort the outer PostgreSQL transaction before the fallback read.
                $refund = DB::transaction(fn (): Refund => Refund::create([
                    'payment_transaction_id' => $locked->id,
                    'provider_refund_id' => is_string($providerRefundId) && $providerRefundId !== '' ? $providerRefundId : null,
                    'idempotency_key' => $scopedKey,
                    'amount_minor' => $amountMinor,
                    'currency' => $locked->currency,
                    'reason' => $reason,
                    'status' => $providerRefund['status'] === 'succeeded' ? 'succeeded' : 'pending',
                    'created_by' => auth()->id(),
                ]));
            } catch (QueryException $exception) {
                // A concurrent request with the same key may have inserted the
                // refund between our lookup and insert. Return that row instead
                // of fabricating a second provider refund.
                if (! $this->isUniqueViolation($exception)) {
                    throw $exception;
                }

                $existing = Refund::where('idempotency_key', $scopedKey)->first();

                if ($existing === null) {
                    throw $exception;
                }

                return ['refund' => $existing];
            }

            $this->ledger->recordRefund(
                $locked,
                $amountMinor,
                $reason,
                $refund->provider_refund_id,
            );

            $this->audit->record('payment.refund_issued', 'refund', (string) $refund->id, [
                'payment_id' => $locked->id,
                'amount_minor' => $amountMinor,
            ]);

            return ['refund' => $refund];
        });
    }

    public function ingestWebhook(string $provider, string $rawPayload, ?string $signature, ?string $timestamp): WebhookEvent
    {
        if (! in_array($provider, ['stripe'], true)) {
            throw DomainException::unprocessable('Unsupported payment provider.', 'UNSUPPORTED_PAYMENT_PROVIDER');
        }

        // Prefer the provider-specific secret. The generic key is retained for
        // backwards compatibility with existing integrations/tests.
        $secret = $provider === 'stripe'
            ? (config('payments.stripe.webhook_secret') ?: config('payments.webhook_secret'))
            : config('payments.webhook_secret');

        if (! is_string($secret) || $secret === '') {
            throw new DomainException(
                'Webhook signing secret is not configured.',
                'WEBHOOK_SECRET_MISSING',
                503,
            );
        }

        if (! $this->verifySignature($rawPayload, $signature, $timestamp, $secret)) {
            throw DomainException::forbidden('Invalid webhook signature.', 'INVALID_WEBHOOK_SIGNATURE');
        }

        $payload = json_decode($rawPayload, true);

        if (! is_array($payload)) {
            throw DomainException::unprocessable('Webhook payload must be JSON.', 'INVALID_WEBHOOK_PAYLOAD');
        }

        $eventId = (string) ($payload['id'] ?? '');
        $eventType = (string) ($payload['type'] ?? '');

        if ($eventId === '' || $eventType === '') {
            throw DomainException::unprocessable('Webhook payload is missing id or type.', 'INVALID_WEBHOOK_PAYLOAD');
        }

        return DB::transaction(function () use ($provider, $eventId, $eventType, $payload): WebhookEvent {
            $event = WebhookEvent::firstOrCreate(
                ['provider' => $provider, 'provider_event_id' => $eventId],
                [
                    'event_type' => $eventType,
                    'payload' => $payload,
                    'processing_status' => 'received',
                    'received_at' => now(),
                ],
            );

            if ($event->wasRecentlyCreated) {
                ProcessPaymentWebhook::dispatch($event->id)->afterCommit();
            }

            return $event;
        });
    }

    public function processWebhookEvent(WebhookEvent $event): void
    {
        if ($event->processing_status === 'processed') {
            return;
        }

        DB::transaction(function () use ($event): void {
            /** @var WebhookEvent $locked */
            $locked = WebhookEvent::whereKey($event->id)->lockForUpdate()->firstOrFail();

            if ($locked->processing_status === 'processed') {
                return;
            }

            $payload = $locked->payload ?? [];
            $type = (string) ($payload['type'] ?? '');
            $object = $payload['data']['object'] ?? [];

            if (! is_array($object)) {
                $object = [];
            }

            $payment = $this->findPaymentForEvent($locked->provider, $payload, $object);

            if ($payment === null) {
                $this->failWebhook($locked, 'Payment reference not found for this provider.');

                return;
            }

            $processed = match (true) {
                in_array($type, ['payment_intent.succeeded', 'checkout.session.completed'], true) => $this->handleCapture($locked, $payment, $payload, $object, $type),
                in_array($type, ['payment_intent.payment_failed', 'checkout.session.expired'], true) => $this->handleFailedPayment($locked, $payment, $type),
                $type === 'charge.refunded' => $this->handleChargeRefunded($locked, $payment, $object),
                in_array($type, ['refund.created', 'refund.updated'], true) => $this->handleRefundEvent($locked, $payment, $object, $type),
                default => $this->ignoreEvent($locked, $payment, $type, 'unsupported_event_type'),
            };

            if (! $processed) {
                return;
            }

            $locked->update([
                'processing_status' => 'processed',
                'processed_at' => now(),
            ]);

            $this->audit->record('payment.webhook_processed', 'webhook_event', (string) $locked->id, [
                'event_type' => $type,
                'payment_id' => $payment->id,
            ]);
        });
    }

    /**
     * @param  array<string, mixed>  $payload
     * @param  array<string, mixed>  $object
     */
    private function findPaymentForEvent(string $provider, array $payload, array $object): ?PaymentTransaction
    {
        $references = $this->paymentReferenceCandidates($payload, $object);

        if ($references === []) {
            return null;
        }

        $payment = PaymentTransaction::where('provider', $provider)
            ->whereIn('provider_payment_intent_id', $references)
            ->first();

        if ($payment !== null) {
            return $payment;
        }

        return PaymentTransaction::where('provider', $provider)
            ->whereIn('provider_payment_id', $references)
            ->first();
    }

    /**
     * @param  array<string, mixed>  $payload
     * @param  array<string, mixed>  $object
     * @return list<string>
     */
    private function paymentReferenceCandidates(array $payload, array $object): array
    {
        $nestedRefund = is_array($object['refund'] ?? null) ? $object['refund'] : [];
        $payloadRefund = is_array($payload['refund'] ?? null) ? $payload['refund'] : [];
        $references = [
            $object['id'] ?? null,
            $object['payment_intent'] ?? null,
            $payload['payment_intent'] ?? null,
            $object['payment_intent_id'] ?? null,
            $nestedRefund['payment_intent'] ?? null,
            $payloadRefund['payment_intent'] ?? null,
        ];

        foreach (($object['refunds']['data'] ?? []) as $refund) {
            if (is_array($refund)) {
                $references[] = $refund['payment_intent'] ?? null;
            }
        }

        return array_values(array_unique(array_filter(
            $references,
            static fn (mixed $value): bool => is_string($value) && $value !== '',
        )));
    }

    /**
     * @param  array<string, mixed>  $payload
     * @param  array<string, mixed>  $object
     */
    private function handleCapture(
        WebhookEvent $event,
        PaymentTransaction $payment,
        array $payload,
        array $object,
        string $type,
    ): bool {
        if ($type === 'checkout.session.completed' && ($object['payment_status'] ?? null) !== 'paid') {
            $this->failWebhook($event, 'Checkout session was not paid.');

            return false;
        }

        $paymentIntentId = $this->firstString([
            $object['payment_intent'] ?? null,
            $object['payment_intent_id'] ?? null,
            $payload['payment_intent'] ?? null,
        ]);

        if ($paymentIntentId !== null) {
            if ($payment->provider_payment_intent_id === null) {
                $payment->update(['provider_payment_intent_id' => $paymentIntentId]);
            } elseif ($payment->provider_payment_intent_id !== $paymentIntentId) {
                $this->audit->record('payment.webhook_payment_intent_mismatch', 'webhook_event', (string) $event->id, [
                    'event_type' => $type,
                    'payment_id' => $payment->id,
                ]);
            }
        }

        $amount = $object['amount_received'] ?? $object['amount_total'] ?? $object['amount'] ?? null;
        $currency = isset($object['currency']) ? strtoupper((string) $object['currency']) : null;

        // Real provider events always include an amount and currency.
        // Synthetic/minimal events keep the legacy contract and rely on
        // the stored, server-created payment amount instead.
        if ($amount !== null && $currency !== null) {
            if (! is_int($amount) || $amount !== $payment->amount_minor || $currency !== $payment->currency) {
                $this->failWebhook($event, 'Webhook amount or currency does not match the payment record.');

                return false;
            }
        }

        if ($payment->status !== 'captured') {
            $payment->update([
                'status' => 'captured',
                'captured_at' => now(),
            ]);

            $this->ledger->recordCapture($payment);
            $this->orders->markPaid($payment->order, $payment->amount_minor);

            $this->notifications->notify(
                $payment->order->buyer,
                'payment.captured',
                'Payment received',
                'Your payment for order '.$payment->order->tracking_reference.' was confirmed.',
                ['order_id' => $payment->order_id],
            );
        }

        return true;
    }

    private function handleFailedPayment(WebhookEvent $event, PaymentTransaction $payment, string $type): bool
    {
        if ($payment->status === 'captured' || $payment->captured_at !== null) {
            return $this->ignoreEvent($event, $payment, $type, 'captured_payment_not_downgraded');
        }

        $payment->update(['status' => 'failed']);

        return true;
    }

    /**
     * @param  array<string, mixed>  $object
     */
    private function handleChargeRefunded(WebhookEvent $event, PaymentTransaction $payment, array $object): bool
    {
        if (! $this->providerConfirmsRefund($object)) {
            return $this->ignoreEvent($event, $payment, 'charge.refunded', 'refund_not_confirmed');
        }

        $refundIds = $this->refundIds($object);

        if ($refundIds === []) {
            return $this->ignoreEvent($event, $payment, 'charge.refunded', 'refund_id_missing');
        }

        $refunds = Refund::where('payment_transaction_id', $payment->id)
            ->whereIn('provider_refund_id', $refundIds)
            ->get();

        if ($refunds->isEmpty()) {
            return $this->ignoreEvent($event, $payment, 'charge.refunded', 'refund_not_matched');
        }

        foreach ($refunds as $refund) {
            if ($refund->status !== 'succeeded') {
                $refund->update(['status' => 'succeeded']);
            }
        }

        return true;
    }

    /**
     * @param  array<string, mixed>  $object
     */
    private function handleRefundEvent(WebhookEvent $event, PaymentTransaction $payment, array $object, string $type): bool
    {
        $nestedRefund = is_array($object['refund'] ?? null) ? $object['refund'] : [];
        $status = $this->firstString([$object['status'] ?? null, $nestedRefund['status'] ?? null]);

        if ($status !== 'succeeded') {
            return $this->ignoreEvent($event, $payment, $type, 'refund_not_confirmed');
        }

        $refundId = $this->firstString([$object['id'] ?? null, $nestedRefund['id'] ?? null]);

        if ($refundId === null || ! str_starts_with($refundId, 're_')) {
            $this->failWebhook($event, 'Refund event did not include a refund ID.');

            return false;
        }

        $refund = Refund::where('payment_transaction_id', $payment->id)
            ->where('provider_refund_id', $refundId)
            ->first();

        if ($refund === null) {
            $this->failWebhook($event, 'Refund record not found for this payment.');

            return false;
        }

        if ($refund->status !== 'succeeded') {
            $refund->update(['status' => 'succeeded']);
        }

        return true;
    }

    /**
     * @param  array<string, mixed>  $object
     */
    private function providerConfirmsRefund(array $object): bool
    {
        $refunded = $object['refunded'] ?? false;
        $amountRefunded = $object['amount_refunded'] ?? null;
        $nestedRefund = is_array($object['refund'] ?? null) ? $object['refund'] : [];

        if ($refunded === true || (is_string($refunded) && strtolower($refunded) === 'true')) {
            return true;
        }

        if (is_numeric($amountRefunded) && (int) $amountRefunded > 0) {
            return true;
        }

        if ($this->refundObjectSucceeded($nestedRefund)) {
            return true;
        }

        foreach (($object['refunds']['data'] ?? []) as $refund) {
            if (is_array($refund) && $this->refundObjectSucceeded($refund)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param  array<string, mixed>  $refund
     */
    private function refundObjectSucceeded(array $refund): bool
    {
        return $this->firstString([$refund['status'] ?? null]) === 'succeeded';
    }

    /**
     * @param  array<string, mixed>  $object
     * @return list<string>
     */
    private function refundIds(array $object): array
    {
        $nestedRefund = is_array($object['refund'] ?? null) ? $object['refund'] : [];
        $candidates = [$object['id'] ?? null, $nestedRefund['id'] ?? null];

        foreach (($object['refunds']['data'] ?? []) as $refund) {
            if (is_array($refund)) {
                $candidates[] = $refund['id'] ?? null;
            }
        }

        return array_values(array_unique(array_filter(
            $candidates,
            static fn (mixed $value): bool => is_string($value) && str_starts_with($value, 're_'),
        )));
    }

    private function ignoreEvent(WebhookEvent $event, PaymentTransaction $payment, string $type, string $result): bool
    {
        $this->audit->record('payment.webhook_ignored', 'webhook_event', (string) $event->id, [
            'event_type' => $type,
            'payment_id' => $payment->id,
            'result' => $result,
        ]);

        return true;
    }

    /**
     * @param  list<mixed>  $values
     */
    private function firstString(array $values): ?string
    {
        foreach ($values as $value) {
            if (is_string($value) && $value !== '') {
                return $value;
            }
        }

        return null;
    }

    private function failWebhook(WebhookEvent $event, string $reason): void
    {
        $event->update([
            'processing_status' => 'failed',
            'last_error' => $reason,
            'processed_at' => now(),
        ]);

        $this->audit->record('payment.webhook_rejected', 'webhook_event', (string) $event->id, [
            'reason' => $reason,
        ]);
    }

    private function isUniqueViolation(QueryException $exception): bool
    {
        $sqlState = (string) ($exception->errorInfo[0] ?? $exception->getCode());

        return in_array($sqlState, ['23000', '23505'], true)
            && preg_match('/unique|duplicate/i', $exception->getMessage()) === 1;
    }

    private function verifySignature(string $rawPayload, ?string $signature, ?string $timestamp, string $secret): bool
    {
        if ($signature === null || $signature === '') {
            return false;
        }

        $tolerance = max(30, (int) config('payments.webhook_tolerance_seconds', 300));

        // Stripe format: t=<unix>,v1=<hmac> where hmac = HMAC_SHA256(t.rawBody).
        // During secret rotation Stripe sends several v1 values; any valid one
        // is accepted, but every value is checked in constant time.
        if (preg_match('/(?:^|,)\s*t=(\d+)/', $signature, $timeMatch) === 1) {
            $signedAt = (int) $timeMatch[1];

            if (abs(time() - $signedAt) > $tolerance) {
                return false;
            }

            preg_match_all('/(?:^|,)\s*v1=([a-f0-9]{64})/i', $signature, $signatureMatches);
            $expected = hash_hmac('sha256', $signedAt.'.'.$rawPayload, $secret);

            foreach ($signatureMatches[1] as $provided) {
                if (hash_equals($expected, strtolower($provided))) {
                    return true;
                }
            }

            return false;
        }

        // Phase 1 format retained for non-Stripe integrations and existing tests.
        if ($timestamp === null || ! ctype_digit($timestamp) || abs(time() - (int) $timestamp) > $tolerance) {
            return false;
        }

        $provided = str_starts_with($signature, 'v1=') ? substr($signature, 3) : $signature;
        $expected = hash_hmac('sha256', $timestamp.'.'.$rawPayload, $secret);

        return hash_equals($expected, $provided);
    }
}
