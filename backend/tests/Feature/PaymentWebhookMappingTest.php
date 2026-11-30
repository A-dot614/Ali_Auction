<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Refund;
use App\Models\WebhookEvent;
use App\Services\PaymentService;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PaymentWebhookMappingTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config(['payments.webhook_secret' => 'webhook-mapping-secret']);
    }

    /**
     * @return array<string, array{0: string, 1: array<string, mixed>}>
     */
    public static function paymentReferencePayloads(): array
    {
        return [
            'object id' => ['evt_ref_object_id', [
                'id' => 'evt_ref_object_id',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => ['id' => 'pi_target']],
            ]],
            'object payment_intent' => ['evt_ref_object_payment_intent', [
                'id' => 'evt_ref_object_payment_intent',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => [
                    'id' => 'cs_unrelated',
                    'payment_intent' => 'pi_target',
                ]],
            ]],
            'payload payment_intent' => ['evt_ref_payload_payment_intent', [
                'id' => 'evt_ref_payload_payment_intent',
                'type' => 'payment_intent.succeeded',
                'payment_intent' => 'pi_target',
                'data' => ['object' => ['id' => 'cs_unrelated']],
            ]],
            'object payment_intent_id' => ['evt_ref_object_payment_intent_id', [
                'id' => 'evt_ref_object_payment_intent_id',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => [
                    'id' => 'cs_unrelated',
                    'payment_intent_id' => 'pi_target',
                ]],
            ]],
            'refund payment_intent' => ['evt_refund_payment_intent', [
                'id' => 'evt_refund_payment_intent',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => [
                    'id' => 'cs_unrelated',
                    'refund' => ['payment_intent' => 'pi_target'],
                ]],
            ]],
        ];
    }

    #[DataProvider('paymentReferencePayloads')]
    public function test_finds_payment_by_each_supported_reference(string $eventId, array $payload): void
    {
        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'total_minor' => 10000,
        ]);
        $payment = PaymentTransaction::factory()->create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_session',
            'provider_payment_intent_id' => 'pi_target',
            'amount_minor' => 10000,
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => $eventId,
            'event_type' => 'payment_intent.succeeded',
            'payload' => $payload,
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertDatabaseHas('payment_transactions', [
            'id' => $payment->id,
            'status' => 'captured',
        ]);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'paid',
        ]);
        $this->assertSame('processed', $event->fresh()->processing_status);
    }

    public function test_checkout_session_completed_persists_payment_intent_id_and_captures(): void
    {
        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'total_minor' => 10000,
        ]);
        $payment = PaymentTransaction::factory()->create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_checkout',
            'provider_payment_intent_id' => null,
            'amount_minor' => 10000,
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_checkout_completed',
            'event_type' => 'checkout.session.completed',
            'payload' => [
                'id' => 'evt_checkout_completed',
                'type' => 'checkout.session.completed',
                'data' => ['object' => [
                    'id' => 'cs_checkout',
                    'payment_intent' => 'pi_from_checkout',
                    'payment_status' => 'paid',
                    'amount_total' => 10000,
                    'currency' => 'cad',
                ]],
            ],
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertDatabaseHas('payment_transactions', [
            'id' => $payment->id,
            'provider_payment_intent_id' => 'pi_from_checkout',
            'status' => 'captured',
        ]);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'paid',
        ]);
    }

    /**
     * @return array<string, array{0: string}>
     */
    public static function failedPaymentEventTypes(): array
    {
        return [
            'payment_intent.payment_failed' => ['payment_intent.payment_failed'],
            'checkout.session.expired' => ['checkout.session.expired'],
        ];
    }

    #[DataProvider('failedPaymentEventTypes')]
    public function test_failed_payment_events_do_not_downgrade_a_captured_payment(string $eventType): void
    {
        $order = Order::factory()->create([
            'status' => 'paid',
            'payment_status' => 'paid',
            'total_minor' => 10000,
        ]);
        $payment = PaymentTransaction::factory()->captured()->create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_captured',
            'provider_payment_intent_id' => 'pi_captured',
            'amount_minor' => 10000,
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_'.$eventType,
            'event_type' => $eventType,
            'payload' => [
                'id' => 'evt_'.$eventType,
                'type' => $eventType,
                'data' => ['object' => [
                    'id' => 'pi_captured',
                    'payment_intent' => 'pi_captured',
                ]],
            ],
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertDatabaseHas('payment_transactions', [
            'id' => $payment->id,
            'status' => 'captured',
            'captured_at' => $payment->captured_at,
        ]);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'paid',
        ]);
        $this->assertSame('processed', $event->fresh()->processing_status);
    }

    public function test_charge_refunded_leaves_refund_pending_without_provider_confirmation(): void
    {
        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_refund',
            'provider_payment_intent_id' => 'pi_refund',
            'amount_minor' => 10000,
        ]);
        $refund = Refund::factory()->create([
            'payment_transaction_id' => $payment->id,
            'provider_refund_id' => 're_pending',
            'amount_minor' => 1000,
            'status' => 'pending',
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_charge_not_refunded',
            'event_type' => 'charge.refunded',
            'payload' => [
                'id' => 'evt_charge_not_refunded',
                'type' => 'charge.refunded',
                'data' => ['object' => [
                    'id' => 'ch_refund',
                    'payment_intent' => 'pi_refund',
                    'refunded' => false,
                    'amount_refunded' => 0,
                    'refunds' => ['data' => [[
                        'id' => 're_pending',
                        'status' => 'pending',
                    ]]],
                ]],
            ],
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertSame('pending', $refund->fresh()->status);
        $this->assertSame('processed', $event->fresh()->processing_status);
    }

    public function test_charge_refunded_marks_matching_refund_succeeded_when_provider_confirms(): void
    {
        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_refund_confirmed',
            'provider_payment_intent_id' => 'pi_refund_confirmed',
            'amount_minor' => 10000,
        ]);
        $refund = Refund::factory()->create([
            'payment_transaction_id' => $payment->id,
            'provider_refund_id' => 're_confirmed',
            'amount_minor' => 1000,
            'status' => 'pending',
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_charge_refunded',
            'event_type' => 'charge.refunded',
            'payload' => [
                'id' => 'evt_charge_refunded',
                'type' => 'charge.refunded',
                'data' => ['object' => [
                    'id' => 'ch_refund_confirmed',
                    'payment_intent' => 'pi_refund_confirmed',
                    'refunded' => true,
                    'amount_refunded' => 1000,
                    'refunds' => ['data' => [[
                        'id' => 're_confirmed',
                        'status' => 'succeeded',
                    ]]],
                ]],
            ],
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertSame('succeeded', $refund->fresh()->status);
        $this->assertSame('processed', $event->fresh()->processing_status);
    }

    public function test_refund_updated_requires_a_provider_refund_id(): void
    {
        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_refund_event',
            'provider_payment_intent_id' => 'pi_refund_event',
            'amount_minor' => 10000,
        ]);
        $refund = Refund::factory()->create([
            'payment_transaction_id' => $payment->id,
            'provider_refund_id' => 're_event',
            'amount_minor' => 1000,
            'status' => 'pending',
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_refund_updated',
            'event_type' => 'refund.updated',
            'payload' => [
                'id' => 'evt_refund_updated',
                'type' => 'refund.updated',
                'data' => ['object' => [
                    'id' => 're_event',
                    'payment_intent' => 'pi_refund_event',
                    'status' => 'succeeded',
                ]],
            ],
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertSame('succeeded', $refund->fresh()->status);
        $this->assertSame('processed', $event->fresh()->processing_status);
    }

    public function test_refund_event_without_refund_id_fails_for_safe_retry(): void
    {
        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_refund_bad',
            'provider_payment_intent_id' => 'pi_refund_bad',
            'amount_minor' => 10000,
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_refund_no_id',
            'event_type' => 'refund.created',
            'payload' => [
                'id' => 'evt_refund_no_id',
                'type' => 'refund.created',
                'data' => ['object' => [
                    'id' => 'ch_refund_bad',
                    'payment_intent' => 'pi_refund_bad',
                    'status' => 'succeeded',
                ]],
            ],
            'processing_status' => 'received',
            'received_at' => now(),
        ]);

        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertSame('failed', $event->fresh()->processing_status);
        $this->assertStringContainsString('refund ID', (string) $event->fresh()->last_error);
        $this->assertSame('captured', $payment->fresh()->status);
    }

    public function test_failed_event_can_be_retried_after_missing_payment_exists(): void
    {
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_retry_after_payment',
            'event_type' => 'payment_intent.succeeded',
            'payload' => [
                'id' => 'evt_retry_after_payment',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => ['id' => 'pi_late']],
            ],
            'processing_status' => 'failed',
            'last_error' => 'Payment reference not found for this provider.',
            'received_at' => now(),
            'processed_at' => now(),
        ]);

        /** @var PaymentService $payments */
        $payments = app(PaymentService::class);
        $payments->processWebhookEvent($event);

        $this->assertSame('failed', $event->fresh()->processing_status);

        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'total_minor' => 10000,
        ]);
        $payment = PaymentTransaction::factory()->create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_late',
            'provider_payment_intent_id' => 'pi_late',
            'amount_minor' => 10000,
        ]);

        $payments->processWebhookEvent($event->fresh());

        $this->assertSame('processed', $event->fresh()->processing_status);
        $this->assertDatabaseHas('payment_transactions', [
            'id' => $payment->id,
            'status' => 'captured',
        ]);
    }

    public function test_stripe_signature_header_accepts_second_valid_v1_signature(): void
    {
        $timestamp = (string) time();
        $payload = json_encode([
            'id' => 'evt_multi_signature',
            'type' => 'payment_intent.succeeded',
            'data' => ['object' => ['id' => 'pi_multi']],
        ], JSON_THROW_ON_ERROR);
        $valid = hash_hmac('sha256', $timestamp.'.'.$payload, 'webhook-mapping-secret');
        $signature = 't='.$timestamp.',v1='.str_repeat('0', 64).',v1='.$valid;

        $this->withHeader('Stripe-Signature', $signature)
            ->postJson('/api/v1/webhooks/payments/stripe', json_decode($payload, true))
            ->assertAccepted();

        $this->assertDatabaseHas('webhook_events', [
            'provider' => 'stripe',
            'provider_event_id' => 'evt_multi_signature',
        ]);
    }

    public function test_stripe_signature_header_rejects_stale_timestamp(): void
    {
        $timestamp = (string) (time() - 3600);
        $payload = json_encode([
            'id' => 'evt_stale',
            'type' => 'payment_intent.succeeded',
        ], JSON_THROW_ON_ERROR);
        $valid = hash_hmac('sha256', $timestamp.'.'.$payload, 'webhook-mapping-secret');

        $this->withHeader('Stripe-Signature', 't='.$timestamp.',v1='.$valid)
            ->postJson('/api/v1/webhooks/payments/stripe', json_decode($payload, true))
            ->assertForbidden()
            ->assertJsonPath('error.code', 'INVALID_WEBHOOK_SIGNATURE');

        $this->assertDatabaseMissing('webhook_events', [
            'provider_event_id' => 'evt_stale',
        ]);
    }

    public function test_stripe_signature_header_rejects_all_invalid_signatures(): void
    {
        $timestamp = (string) time();
        $payload = [
            'id' => 'evt_all_invalid',
            'type' => 'payment_intent.succeeded',
        ];
        $signature = 't='.$timestamp.',v1='.str_repeat('1', 64).',v1='.str_repeat('2', 64);

        $this->withHeader('Stripe-Signature', $signature)
            ->postJson('/api/v1/webhooks/payments/stripe', $payload)
            ->assertForbidden()
            ->assertJsonPath('error.code', 'INVALID_WEBHOOK_SIGNATURE');

        $this->assertDatabaseMissing('webhook_events', [
            'provider_event_id' => 'evt_all_invalid',
        ]);
    }
}
