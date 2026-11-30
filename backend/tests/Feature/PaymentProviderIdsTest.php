<?php

namespace Tests\Feature;

use App\Exceptions\DomainException;
use App\Models\FinancialTransaction;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Refund;
use App\Services\PaymentGateway;
use App\Services\PaymentService;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class PaymentProviderIdsTest extends TestCase
{
    public function test_checkout_stores_session_and_payment_intent_ids(): void
    {
        $gateway = new class implements PaymentGateway
        {
            public function name(): string
            {
                return 'test';
            }

            public function createIntent(Order $order, string $idempotencyKey): array
            {
                return [
                    'provider_payment_id' => 'cs_checkout_123',
                    'provider_payment_intent_id' => 'pi_checkout_123',
                    'checkout_url' => 'https://example.test/checkout',
                    'status' => 'created',
                ];
            }

            public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
            {
                return ['id' => 're_unused', 'status' => 'succeeded'];
            }
        };

        $this->app->instance(PaymentGateway::class, $gateway);

        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'total_minor' => 10000,
        ]);

        $this->actingAs($order->buyer, 'sanctum')->postJson(
            "/api/v1/orders/{$order->id}/checkout",
            ['idempotency_key' => 'checkout-key'],
        )->assertCreated();

        $payment = PaymentTransaction::where('order_id', $order->id)->firstOrFail();

        $this->assertSame('cs_checkout_123', $payment->provider_payment_id);
        $this->assertSame('pi_checkout_123', $payment->provider_payment_intent_id);
    }

    public function test_refund_uses_payment_intent_id_and_falls_back_to_session_id(): void
    {
        $gateway = new class implements PaymentGateway
        {
            /** @var list<string> */
            public array $refundTargets = [];

            public function name(): string
            {
                return 'test';
            }

            public function createIntent(Order $order, string $idempotencyKey): array
            {
                return [
                    'provider_payment_id' => 'cs_unused',
                    'checkout_url' => 'https://example.test/checkout',
                    'status' => 'created',
                ];
            }

            public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
            {
                $this->refundTargets[] = $providerPaymentId;

                return ['id' => 're_'.$idempotencyKey, 'status' => 'succeeded'];
            }
        };

        $this->app->instance(PaymentGateway::class, $gateway);

        $withIntent = PaymentTransaction::factory()->captured()->create([
            'provider' => 'test',
            'provider_payment_id' => 'cs_legacy',
            'provider_payment_intent_id' => 'pi_current',
            'amount_minor' => 10000,
        ]);
        $legacy = PaymentTransaction::factory()->captured()->create([
            'provider' => 'test',
            'provider_payment_id' => 'cs_only',
            'provider_payment_intent_id' => null,
            'amount_minor' => 10000,
        ]);

        /** @var PaymentService $payments */
        $payments = app(PaymentService::class);
        $payments->refund($withIntent, 1000, 'Intent refund', 'intent-key');
        $payments->refund($legacy, 1000, 'Legacy refund', 'legacy-key');

        $this->assertSame(['pi_current', 'cs_only'], $gateway->refundTargets);
    }

    public function test_two_different_refund_keys_cannot_exceed_captured_amount(): void
    {
        $gateway = new class implements PaymentGateway
        {
            public int $providerCalls = 0;

            public function name(): string
            {
                return 'test';
            }

            public function createIntent(Order $order, string $idempotencyKey): array
            {
                return [
                    'provider_payment_id' => 'cs_unused',
                    'checkout_url' => 'https://example.test/checkout',
                    'status' => 'created',
                ];
            }

            public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
            {
                $this->providerCalls++;

                return ['id' => 're_'.$idempotencyKey, 'status' => 'succeeded'];
            }
        };

        $this->app->instance(PaymentGateway::class, $gateway);

        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'test',
            'provider_payment_intent_id' => 'pi_locked',
            'amount_minor' => 10000,
        ]);

        /** @var PaymentService $payments */
        $payments = app(PaymentService::class);
        $payments->refund($payment, 7000, 'First refund', 'first-key');

        try {
            $payments->refund($payment, 5000, 'Second refund', 'second-key');
            $this->fail('A second refund exceeding the captured amount should have been rejected.');
        } catch (DomainException $exception) {
            $this->assertSame('REFUND_EXCEEDS_CAPTURED', $exception->errorCode);
        }

        // Sequential lock simulation. True multi-process contention requires
        // separate load testing against PostgreSQL.
        $this->assertSame(1, $gateway->providerCalls);
        $this->assertSame(1, Refund::where('payment_transaction_id', $payment->id)->count());
    }

    public function test_unique_violation_returns_existing_refund_without_second_provider_call(): void
    {
        $gateway = new class implements PaymentGateway
        {
            public int $providerCalls = 0;

            /** @var callable|null */
            public $onRefund = null;

            public function name(): string
            {
                return 'test';
            }

            public function createIntent(Order $order, string $idempotencyKey): array
            {
                return [
                    'provider_payment_id' => 'cs_unused',
                    'checkout_url' => 'https://example.test/checkout',
                    'status' => 'created',
                ];
            }

            public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
            {
                $this->providerCalls++;

                if ($this->onRefund !== null) {
                    ($this->onRefund)();
                }

                return ['id' => 're_race', 'status' => 'succeeded'];
            }
        };

        $this->app->instance(PaymentGateway::class, $gateway);

        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'test',
            'provider_payment_intent_id' => 'pi_race',
            'amount_minor' => 10000,
        ]);

        $scopedKey = sprintf('%d:%s', $payment->id, 'race-key');
        $concurrentRefund = null;

        $gateway->onRefund = function () use ($payment, $scopedKey, &$concurrentRefund): void {
            $concurrentRefund = Refund::create([
                'payment_transaction_id' => $payment->id,
                'provider_refund_id' => 're_existing',
                'idempotency_key' => $scopedKey,
                'amount_minor' => 4000,
                'currency' => $payment->currency,
                'reason' => 'Concurrent refund',
                'status' => 'succeeded',
            ]);
        };

        /** @var PaymentService $payments */
        $payments = app(PaymentService::class);
        $result = $payments->refund($payment, 4000, 'Race refund', 'race-key');

        $this->assertNotNull($concurrentRefund);
        $this->assertSame($concurrentRefund->id, $result['refund']->id);
        $this->assertSame(1, Refund::where('payment_transaction_id', $payment->id)->count());
        $this->assertSame(1, $gateway->providerCalls);
        $this->assertSame(0, FinancialTransaction::where('transaction_type', 'refund')->count());
    }

    public function test_refund_rejects_non_positive_amount_and_rethrows_non_unique_database_errors(): void
    {
        $gateway = new class implements PaymentGateway
        {
            public int $providerCalls = 0;

            public function name(): string
            {
                return 'test';
            }

            public function createIntent(Order $order, string $idempotencyKey): array
            {
                return [
                    'provider_payment_id' => 'cs_unused',
                    'checkout_url' => 'https://example.test/checkout',
                    'status' => 'created',
                ];
            }

            public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
            {
                $this->providerCalls++;

                return ['id' => 're_non_unique', 'status' => 'succeeded'];
            }
        };

        $this->app->instance(PaymentGateway::class, $gateway);

        $payment = PaymentTransaction::factory()->captured()->create([
            'provider' => 'test',
            'provider_payment_intent_id' => 'pi_guard',
            'amount_minor' => 10000,
        ]);

        /** @var PaymentService $payments */
        $payments = app(PaymentService::class);

        try {
            $payments->refund($payment, 0, 'Zero amount', 'zero-key');
            $this->fail('Zero-amount refund should be rejected before calling the provider.');
        } catch (DomainException $exception) {
            $this->assertSame('INVALID_REFUND_AMOUNT', $exception->errorCode);
        }

        $this->assertSame(0, $gateway->providerCalls);

        $armed = true;
        Refund::creating(function () use (&$armed): void {
            if ($armed) {
                DB::statement('SELECT * FROM non_existent_refund_guard_table');
            }
        });

        try {
            $payments->refund($payment, 1000, 'Trigger DB error', 'non-unique-key');
            $this->fail('Non-unique QueryException inside refund() should be rethrown.');
        } catch (QueryException) {
            $this->assertSame(1, $gateway->providerCalls);
        } finally {
            $armed = false;
        }

        $this->assertSame(0, Refund::where('payment_transaction_id', $payment->id)->count());
    }
}
