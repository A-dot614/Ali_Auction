<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\WebhookEvent;
use App\Services\PaymentService;
use Tests\TestCase;

class PaymentWebhookTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config(['payments.webhook_secret' => 'test-webhook-secret']);
    }

    public function test_valid_signed_webhook_is_accepted(): void
    {
        $payload = json_encode([
            'id' => 'evt_test_123',
            'type' => 'payment_intent.succeeded',
            'data' => ['object' => ['id' => 'pi_test_123']],
        ], JSON_THROW_ON_ERROR);
        $timestamp = (string) time();

        $response = $this->postJson(
            '/api/v1/webhooks/payments/stripe',
            json_decode($payload, true),
            [
                'X-Webhook-Timestamp' => $timestamp,
                'X-Signature' => 'v1='.hash_hmac('sha256', $timestamp.'.'.$payload, 'test-webhook-secret'),
            ],
        );

        $response->assertAccepted()
            ->assertJsonPath('data.received', true)
            ->assertJsonPath('data.event_id', 'evt_test_123');

        $this->assertDatabaseHas('webhook_events', [
            'provider' => 'stripe',
            'provider_event_id' => 'evt_test_123',
        ]);
    }

    public function test_webhook_with_invalid_signature_is_rejected(): void
    {
        $payload = [
            'id' => 'evt_bad_sig',
            'type' => 'payment_intent.succeeded',
        ];

        $this->postJson(
            '/api/v1/webhooks/payments/stripe',
            $payload,
            [
                'X-Webhook-Timestamp' => (string) time(),
                'X-Signature' => 'v1=bad-signature',
            ],
        )->assertForbidden()
            ->assertJsonPath('error.code', 'INVALID_WEBHOOK_SIGNATURE');

        $this->assertDatabaseMissing('webhook_events', [
            'provider_event_id' => 'evt_bad_sig',
        ]);
    }

    public function test_duplicate_webhook_event_is_deduplicated(): void
    {
        $payload = json_encode([
            'id' => 'evt_duplicate',
            'type' => 'payment_intent.succeeded',
        ], JSON_THROW_ON_ERROR);
        $timestamp = (string) time();
        $signature = 'v1='.hash_hmac('sha256', $timestamp.'.'.$payload, 'test-webhook-secret');

        $headers = [
            'X-Webhook-Timestamp' => $timestamp,
            'X-Signature' => $signature,
        ];

        $this->postJson('/api/v1/webhooks/payments/stripe', json_decode($payload, true), $headers)
            ->assertAccepted();

        $this->postJson('/api/v1/webhooks/payments/stripe', json_decode($payload, true), $headers)
            ->assertAccepted();

        $this->assertSame(1, WebhookEvent::where('provider_event_id', 'evt_duplicate')->count());
    }

    public function test_missing_webhook_secret_returns_service_unavailable(): void
    {
        config(['payments.webhook_secret' => null]);

        $this->postJson(
            '/api/v1/webhooks/payments/stripe',
            ['id' => 'evt_no_secret', 'type' => 'payment_intent.succeeded'],
            ['X-Signature' => 'v1=anything'],
        )->assertServiceUnavailable()
            ->assertJsonPath('error.code', 'WEBHOOK_SECRET_MISSING');
    }

    public function test_processed_webhook_marks_order_paid(): void
    {
        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'total_minor' => 10000,
        ]);
        $payment = PaymentTransaction::factory()->create([
            'order_id' => $order->id,
            'provider_payment_id' => 'pi_mark_paid',
            'amount_minor' => 10000,
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_mark_paid',
            'event_type' => 'payment_intent.succeeded',
            'payload' => [
                'id' => 'evt_mark_paid',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => ['id' => 'pi_mark_paid']],
            ],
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
    }
}
