<?php

namespace Tests\Feature;

use App\Jobs\ProcessPaymentWebhook;
use App\Models\AuditLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Role;
use App\Models\User;
use App\Models\WebhookEvent;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class WebhookRetryAuthorizationTest extends TestCase
{
    public function test_unauthenticated_retry_returns_401(): void
    {
        $event = WebhookEvent::factory()->create([
            'processing_status' => 'failed',
            'last_error' => 'Temporary lookup failure.',
        ]);

        $this->postJson("/api/v1/admin/webhooks/{$event->id}/retry")
            ->assertUnauthorized()
            ->assertJsonPath('error.code', 'UNAUTHENTICATED');
    }

    public function test_buyer_retry_returns_403(): void
    {
        $event = WebhookEvent::factory()->create(['processing_status' => 'failed']);

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson("/api/v1/admin/webhooks/{$event->id}/retry")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');
    }

    public function test_support_role_retry_returns_403(): void
    {
        $event = WebhookEvent::factory()->create(['processing_status' => 'failed']);

        $this->actingAs($this->staff('support'), 'sanctum')
            ->postJson("/api/v1/admin/webhooks/{$event->id}/retry")
            ->assertForbidden()
            ->assertJsonPath('error.code', 'FORBIDDEN');
    }

    public function test_finance_role_can_retry_failed_event_without_fabricating_success(): void
    {
        Queue::fake([ProcessPaymentWebhook::class]);

        $order = Order::factory()->create([
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
        ]);
        $payment = PaymentTransaction::factory()->create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'provider_payment_id' => 'cs_retry',
            'provider_payment_intent_id' => 'pi_retry',
            'amount_minor' => 10000,
        ]);
        $event = WebhookEvent::create([
            'provider' => 'stripe',
            'provider_event_id' => 'evt_finance_retry',
            'event_type' => 'payment_intent.succeeded',
            'payload' => [
                'id' => 'evt_finance_retry',
                'type' => 'payment_intent.succeeded',
                'data' => ['object' => ['id' => 'pi_retry']],
            ],
            'processing_status' => 'failed',
            'last_error' => 'Temporary lookup failure.',
            'received_at' => now(),
            'processed_at' => now(),
        ]);
        $finance = $this->staff('finance');

        $response = $this->actingAs($finance, 'sanctum')
            ->postJson("/api/v1/admin/webhooks/{$event->id}/retry")
            ->assertOk()
            ->assertJsonPath('data.event_id', $event->id)
            ->assertJsonPath('data.processing_status', 'received')
            ->assertJsonMissingPath('data.payment_status');

        $this->assertDatabaseHas('webhook_events', [
            'id' => $event->id,
            'processing_status' => 'received',
            'last_error' => null,
            'processed_at' => null,
        ]);
        $this->assertDatabaseHas('payment_transactions', [
            'id' => $payment->id,
            'status' => 'created',
        ]);
        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'unpaid',
        ]);

        Queue::assertPushed(ProcessPaymentWebhook::class, 1);
        Queue::assertPushed(ProcessPaymentWebhook::class, function (ProcessPaymentWebhook $job) use ($event): bool {
            return $job->webhookEventId === $event->id;
        });

        $audit = AuditLog::where('action', 'payment.webhook_retry_requested')->firstOrFail();
        $this->assertSame($finance->id, $audit->actor_user_id);
        $this->assertSame((string) $event->id, $audit->target_id);
        $this->assertSame('failed', $audit->metadata['from']);
        $this->assertSame('received', $audit->metadata['to']);
        $this->assertSame('received', $response->json('data.processing_status'));
    }

    public function test_processed_event_cannot_be_retried(): void
    {
        Queue::fake([ProcessPaymentWebhook::class]);

        $event = WebhookEvent::factory()->create([
            'processing_status' => 'processed',
            'processed_at' => now(),
        ]);

        $this->actingAs($this->staff('admin'), 'sanctum')
            ->postJson("/api/v1/admin/webhooks/{$event->id}/retry")
            ->assertConflict()
            ->assertJsonPath('error.code', 'WEBHOOK_EVENT_NOT_RETRYABLE');

        $this->assertSame('processed', $event->fresh()->processing_status);
        Queue::assertNothingPushed();
    }

    private function staff(string ...$roles): User
    {
        $user = User::factory()->create();

        foreach ($roles as $role) {
            $user->roles()->attach(Role::firstOrCreate(['slug' => $role], ['name' => $role]));
        }

        return $user;
    }
}
