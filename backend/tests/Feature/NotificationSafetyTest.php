<?php

namespace Tests\Feature;

use App\Jobs\PublishOutboxEvents;
use App\Jobs\SendNotification;
use App\Models\Notification;
use App\Models\NotificationPreference;
use App\Models\OutboxEvent;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class NotificationSafetyTest extends TestCase
{
    public function test_verification_url_is_stored_only_in_notification_data(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Notification Owner',
            'email' => 'notification-owner@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated();

        $notification = Notification::where('type', 'email_verification')->firstOrFail();

        $this->assertStringNotContainsString('signature=', $notification->body);
        $this->assertIsArray($notification->data);
        $this->assertArrayHasKey('url', $notification->data);
        $this->assertStringContainsString('signature=', $notification->data['url']);
    }

    public function test_notification_email_log_does_not_contain_recipient_or_verification_url(): void
    {
        $user = User::factory()->create(['email' => 'recipient@example.com']);
        $notification = Notification::factory()->create([
            'user_id' => $user->id,
            'type' => 'email_verification',
            'data' => ['url' => 'https://verify.test/verify?signature=secret'],
        ]);

        Log::spy();

        (new SendNotification($notification->id))->handle();

        Log::shouldHaveReceived('info')->with('Notification email', [
            'notification_id' => $notification->id,
            'type' => $notification->type,
        ])->once();
    }

    public function test_outbox_log_does_not_contain_event_payload(): void
    {
        $event = OutboxEvent::factory()->create([
            'payload' => ['password' => 'super-secret', 'token' => 'secret-token'],
        ]);

        Log::spy();

        (new PublishOutboxEvents)->handle();

        Log::shouldHaveReceived('info')->with('Outbox event published', [
            'id' => $event->id,
            'event_type' => $event->event_type,
        ])->once();
    }

    public function test_sensitive_foreign_keys_cannot_be_mass_assigned(): void
    {
        $user = User::factory()->create();

        $preferences = new NotificationPreference([
            'user_id' => $user->id,
            'email_enabled' => false,
        ]);
        $sellerProfile = new SellerProfile([
            'verification_status' => 'verified',
            'status' => 'suspended',
        ]);

        $this->assertNull($preferences->user_id);
        $this->assertFalse($preferences->email_enabled);
        $this->assertNull($sellerProfile->verification_status);
        $this->assertSame('suspended', $sellerProfile->status);
    }

    public function test_failed_jobs_are_pruned_on_a_weekly_schedule(): void
    {
        $schedule = app(Schedule::class);
        $pruneEvent = collect($schedule->events())->first(
            fn (object $event): bool => str_contains((string) $event->command, 'queue:prune-failed'),
        );

        $this->assertNotNull($pruneEvent);
        $this->assertSame('prune-failed-jobs', $pruneEvent->description);
        $this->assertStringContainsString('--hours=168', (string) $pruneEvent->command);
    }
}
