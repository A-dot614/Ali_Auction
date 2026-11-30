<?php

namespace Tests\Feature;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\PaymentMethod;
use App\Models\User;
use App\Services\DemoPaymentGateway;
use App\Services\PaymentGateway;
use Tests\TestCase;

class PaymentMethodCheckoutTest extends TestCase
{
    public function test_user_can_save_a_masked_card(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'sanctum')->postJson('/api/v1/payment-methods', [
            'card_number' => '4242 4242 4242 4242',
            'exp_month' => 12,
            'exp_year' => (int) now()->addYear()->format('Y'),
            'cvc' => '123',
            'holder_name' => 'Test Buyer',
            'billing_postal' => 'M5V 2T6',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.last4', '4242')
            ->assertJsonPath('data.brand', 'visa')
            ->assertJsonMissingPath('data.card_number');

        $this->assertDatabaseHas('payment_methods', ['user_id' => $user->id, 'last4' => '4242']);
        $this->assertSame(1, PaymentMethod::where('user_id', $user->id)->where('is_default', true)->count());
    }

    public function test_checkout_uses_saved_card_and_applies_coupon(): void
    {
        $this->app->instance(PaymentGateway::class, new DemoPaymentGateway());

        $buyer = User::factory()->create();
        $order = Order::factory()->create([
            'buyer_user_id' => $buyer->id,
            'total_minor' => 20000,
            'subtotal_minor' => 20000,
        ]);

        $method = PaymentMethod::create([
            'user_id' => $buyer->id,
            'brand' => 'visa',
            'last4' => '4242',
            'exp_month' => 12,
            'exp_year' => (int) now()->addYear()->format('Y'),
            'holder_name' => 'Test Buyer',
            'is_default' => true,
        ]);

        Coupon::create([
            'code' => 'WELCOME10',
            'type' => 'percent',
            'value' => 10,
            'min_order_minor' => 0,
            'is_active' => true,
        ]);

        $response = $this->actingAs($buyer, 'sanctum')->postJson("/api/v1/orders/{$order->id}/checkout", [
            'idempotency_key' => 'checkout-coupon-1',
            'payment_method_id' => $method->id,
            'coupon_code' => 'WELCOME10',
        ]);

        $response->assertCreated();

        $order->refresh();
        $this->assertSame('paid', $order->payment_status);
        $this->assertSame(2000, $order->discount_minor);
        $this->assertSame(18000, $order->total_minor);
        $this->assertSame('WELCOME10', $order->coupon_code);
        $this->assertDatabaseHas('payment_transactions', [
            'order_id' => $order->id,
            'payment_method_id' => $method->id,
            'status' => 'captured',
        ]);
    }

    public function test_checkout_rejects_another_users_card(): void
    {
        $this->app->instance(PaymentGateway::class, new DemoPaymentGateway());

        $buyer = User::factory()->create();
        $other = User::factory()->create();
        $order = Order::factory()->create(['buyer_user_id' => $buyer->id]);
        $method = PaymentMethod::create([
            'user_id' => $other->id,
            'brand' => 'visa',
            'last4' => '1111',
            'exp_month' => 12,
            'exp_year' => (int) now()->addYear()->format('Y'),
            'is_default' => true,
        ]);

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/checkout", [
                'idempotency_key' => 'checkout-ownership',
                'payment_method_id' => $method->id,
            ])
            ->assertForbidden()
            ->assertJsonPath('error.code', 'INVALID_PAYMENT_METHOD');
    }
}
