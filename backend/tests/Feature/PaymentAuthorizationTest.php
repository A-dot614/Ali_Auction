<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Services\PaymentGateway;
use App\Services\UnconfiguredPaymentGateway;
use Tests\TestCase;

class PaymentAuthorizationTest extends TestCase
{
    public function test_non_buyer_cannot_checkout_another_users_order(): void
    {
        $order = Order::factory()->create();
        $otherUser = User::factory()->create();

        $this->actingAs($otherUser, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/checkout", ['idempotency_key' => 'checkout-key'])
            ->assertForbidden();
    }

    public function test_buyer_reaches_checkout_service_after_authorization(): void
    {
        $this->app->instance(PaymentGateway::class, new UnconfiguredPaymentGateway);
        config(['payments.gateway' => 'unconfigured']);

        $order = Order::factory()->create(['buyer_user_id' => User::factory()->create()->id]);

        $this->actingAs($order->buyer, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/checkout", ['idempotency_key' => 'checkout-key'])
            ->assertServiceUnavailable()
            ->assertJsonPath('error.code', 'PAYMENT_PROVIDER_NOT_CONFIGURED');
    }

    public function test_finance_role_without_refund_permission_cannot_issue_refund(): void
    {
        $payment = PaymentTransaction::factory()->captured()->create([
            'provider_payment_id' => 'pi_test_refund',
        ]);
        $user = User::factory()->create();
        $user->roles()->attach(Role::firstOrCreate(
            ['slug' => 'finance'],
            ['name' => 'Finance'],
        ));

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/v1/payments/{$payment->id}/refund", [
                'amount_minor' => 100,
                'reason' => 'Authorization test',
                'idempotency_key' => 'refund-key',
            ])
            ->assertForbidden();
    }

    public function test_user_with_refund_permission_reaches_refund_service(): void
    {
        $this->app->instance(PaymentGateway::class, new UnconfiguredPaymentGateway);

        $permission = Permission::firstOrCreate(
            ['slug' => 'refunds.issue'],
            ['name' => 'Refunds issue'],
        );
        $role = Role::firstOrCreate(['slug' => 'finance'], ['name' => 'Finance']);
        $role->permissions()->attach($permission);
        $user = User::factory()->create();
        $user->roles()->attach($role);

        $payment = PaymentTransaction::factory()->captured()->create([
            'provider_payment_id' => 'pi_test_refund_allowed',
        ]);

        $this->actingAs($user, 'sanctum')
            ->postJson("/api/v1/payments/{$payment->id}/refund", [
                'amount_minor' => 100,
                'reason' => 'Authorization test',
                'idempotency_key' => 'refund-key',
            ])
            ->assertServiceUnavailable()
            ->assertJsonPath('error.code', 'PAYMENT_PROVIDER_NOT_CONFIGURED');
    }
}
