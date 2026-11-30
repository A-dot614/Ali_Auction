<?php

namespace Tests\Feature;

use App\Exceptions\DomainException;
use App\Models\FinancialTransaction;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Refund;
use App\Models\User;
use App\Models\WebhookEvent;
use App\Services\FeeService;
use App\Services\PaymentGateway;
use App\Services\PaymentService;
use App\Services\UnconfiguredPaymentGateway;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class FinancialIntegrityTest extends TestCase
{
    public function test_fee_calculation_uses_integer_basis_points(): void
    {
        /** @var FeeService $fees */
        $fees = app(FeeService::class);

        $this->assertSame(1250, $fees->calculateMinor(10000, 1250));
        $this->assertSame(1251, $fees->calculateMinor(10004, 1250));
        $this->assertSame(0, $fees->calculateMinor(0, 1250));
    }

    public function test_no_fee_is_charged_until_rules_are_approved(): void
    {
        config([
            'auction.fees.rules_approved' => false,
            'auction.fees.buyer_premium_basis_points' => 500,
            'auction.fees.commission_basis_points' => 500,
        ]);

        /** @var FeeService $fees */
        $fees = app(FeeService::class);

        $this->assertSame(0, $fees->buyerPremiumMinor(10000));
        $this->assertSame('not_applicable', $fees->platformCommission(10000, 0)['status']);
    }

    public function test_ledger_rows_cannot_be_updated_or_deleted(): void
    {
        $entry = FinancialTransaction::factory()->create(['amount_minor' => 5000]);

        $entry->amount_minor = 9999;
        $entry->save();
        $entry->delete();

        $this->assertDatabaseHas('financial_transactions', [
            'id' => $entry->id,
            'amount_minor' => 5000,
        ]);

        if (DB::getDriverName() === 'pgsql') {
            foreach ([
                fn () => DB::table('financial_transactions')->where('id', $entry->id)->update(['amount_minor' => 9999]),
                fn () => DB::table('financial_transactions')->where('id', $entry->id)->delete(),
            ] as $mutation) {
                try {
                    DB::transaction($mutation);
                    $this->fail('PostgreSQL ledger immutability trigger should reject direct SQL mutation.');
                } catch (QueryException $exception) {
                    $this->assertStringContainsString('financial_transactions is append-only', $exception->getMessage());
                }
            }

            $this->assertDatabaseHas('financial_transactions', [
                'id' => $entry->id,
                'amount_minor' => 5000,
            ]);
        }
    }

    public function test_webhook_with_mismatched_amount_does_not_mark_order_paid(): void
    {
        config(['payments.webhook_secret' => 'test-secret']);

        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'total_minor' => 10000,
        ]);
        $payment = PaymentTransaction::factory()->create([
            'order_id' => $order->id,
            'provider_payment_id' => 'pi_mismatch',
            'amount_minor' => 10000,
        ]);

        $payload = json_encode([
            'id' => 'evt_amount_mismatch',
            'type' => 'payment_intent.succeeded',
            'data' => ['object' => [
                'id' => 'pi_mismatch',
                'amount_received' => 5000,
                'currency' => 'cad',
            ]],
        ], JSON_THROW_ON_ERROR);

        $timestamp = (string) time();
        $this->postJson('/api/v1/webhooks/payments/stripe', json_decode($payload, true), [
            'X-Webhook-Timestamp' => $timestamp,
            'X-Signature' => 'v1='.hash_hmac('sha256', $timestamp.'.'.$payload, 'test-secret'),
        ])->assertAccepted();

        $event = WebhookEvent::where('provider_event_id', 'evt_amount_mismatch')->firstOrFail();
        app(PaymentService::class)->processWebhookEvent($event);

        $this->assertSame('failed', $event->fresh()->processing_status);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'unpaid',
        ]);
        $this->assertDatabaseHas('payment_transactions', [
            'id' => $payment->id,
            'status' => 'created',
        ]);
    }

    public function test_refund_is_idempotent_and_cannot_exceed_captured_amount(): void
    {
        $gateway = new class implements PaymentGateway
        {
            public function name(): string
            {
                return 'test';
            }

            /**
             * @return array{provider_payment_id: string, checkout_url: string, status: string}
             */
            public function createIntent(Order $order, string $idempotencyKey): array
            {
                return [
                    'provider_payment_id' => 'pi_test',
                    'checkout_url' => 'https://example.test/checkout',
                    'status' => 'created',
                ];
            }

            /**
             * @return array{id: string, status: string}
             */
            public function refund(string $providerPaymentId, int $amountMinor, string $idempotencyKey): array
            {
                return ['id' => 're_'.$idempotencyKey, 'status' => 'succeeded'];
            }
        };

        $this->app->instance(PaymentGateway::class, $gateway);
        $user = User::factory()->create();
        $this->actingAs($user, 'sanctum');

        $payment = PaymentTransaction::factory()->create([
            'provider' => 'test',
            'status' => 'captured',
            'amount_minor' => 10000,
            'captured_at' => now(),
        ]);

        /** @var PaymentService $payments */
        $payments = app(PaymentService::class);

        $first = $payments->refund($payment, 2000, 'duplicate item', 'refund-key');
        $second = $payments->refund($payment, 2000, 'duplicate item', 'refund-key');

        $this->assertSame($first['refund']->id, $second['refund']->id);
        $this->assertSame(1, Refund::where('payment_transaction_id', $payment->id)->count());

        try {
            $payments->refund($payment, 9000, 'excessive', 'another-key');
            $this->fail('Refund exceeding captured amount should have been rejected.');
        } catch (DomainException $exception) {
            $this->assertSame('REFUND_EXCEEDS_CAPTURED', $exception->errorCode);
        }
    }

    public function test_unconfigured_gateway_blocks_checkout(): void
    {
        $this->app->instance(PaymentGateway::class, new UnconfiguredPaymentGateway);
        config(['payments.gateway' => 'unconfigured']);

        $order = Order::factory()->create([
            'buyer_user_id' => User::factory()->create()->id,
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
        ]);

        $this->actingAs($order->buyer, 'sanctum')->postJson(
            "/api/v1/orders/{$order->id}/checkout",
            ['idempotency_key' => 'checkout-key'],
        )->assertServiceUnavailable()
            ->assertJsonPath('error.code', 'PAYMENT_PROVIDER_NOT_CONFIGURED');
    }
}
