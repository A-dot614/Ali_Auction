<?php

namespace Tests\Feature;

use App\Jobs\SendNotification;
use App\Models\AuditLog;
use App\Models\Notification;
use App\Models\NotificationPreference;
use App\Models\User;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class NotificationPreferencesTest extends TestCase
{
    public function test_preferences_are_created_with_defaults_on_first_read(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/notifications/preferences')
            ->assertOk()
            ->assertJsonPath('data.email_enabled', true)
            ->assertJsonPath('data.outbid', true)
            ->assertJsonPath('data.auction_result', true)
            ->assertJsonPath('data.auction_extended', true)
            ->assertJsonPath('data.payment', true)
            ->assertJsonPath('data.shipping', true)
            ->assertJsonPath('data.dispute', true)
            ->assertJsonPath('data.marketing', false);

        $this->assertDatabaseHas('notification_preferences', [
            'user_id' => $user->id,
            'email_enabled' => 1,
            'marketing' => 0,
        ]);
    }

    public function test_preferences_can_be_updated_and_are_audited(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/v1/notifications/preferences', [
                'outbid' => false,
                'marketing' => true,
                'email_enabled' => false,
            ])
            ->assertOk()
            ->assertJsonPath('data.outbid', false)
            ->assertJsonPath('data.marketing', true)
            ->assertJsonPath('data.email_enabled', false)
            ->assertJsonPath('data.shipping', true);

        $this->assertDatabaseHas('notification_preferences', [
            'user_id' => $user->id,
            'outbid' => 0,
            'marketing' => 1,
            'email_enabled' => 0,
        ]);
        $this->assertSame(1, AuditLog::where('action', 'notification.preferences_updated')
            ->where('actor_user_id', $user->id)
            ->count());
    }

    public function test_preferences_validation_rejects_non_boolean_values(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->putJson('/api/v1/notifications/preferences', ['outbid' => 'sometimes'])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR');
    }

    public function test_disabled_type_suppresses_in_app_notification_and_email(): void
    {
        Queue::fake();
        $user = User::factory()->create();
        NotificationPreference::factory()->create([
            'user_id' => $user->id,
            'outbid' => false,
            'shipping' => false,
            'dispute' => false,
        ]);
        $notifications = app(NotificationService::class);

        $notifications->notify($user, 'auction.outbid', 'Outbid', 'Body');
        $notifications->notify($user, 'shipping.updated', 'Shipped', 'Body');
        $notifications->notify($user, 'dispute.opened', 'Dispute', 'Body');

        $this->assertSame(0, Notification::where('user_id', $user->id)->count());
        Queue::assertNothingPushed();

        $notifications->notify($user, 'auction.extended', 'Extended', 'Body');
        $this->assertSame(1, Notification::where('user_id', $user->id)->count());
        Queue::assertPushed(SendNotification::class, 1);
    }

    public function test_disabled_email_keeps_in_app_notification_without_dispatching_email(): void
    {
        Queue::fake();
        $user = User::factory()->create();
        NotificationPreference::factory()->create([
            'user_id' => $user->id,
            'email_enabled' => false,
        ]);

        app(NotificationService::class)->notify($user, 'payment.captured', 'Paid', 'Body');

        $this->assertSame(1, Notification::where('user_id', $user->id)->count());
        Queue::assertNotPushed(SendNotification::class);
    }

    public function test_read_all_marks_only_current_user_unread_notifications(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        Notification::factory()->count(2)->create(['user_id' => $user->id]);
        Notification::factory()->read()->create(['user_id' => $user->id]);
        $otherNotification = Notification::factory()->create(['user_id' => $otherUser->id]);

        $this->actingAs($user, 'sanctum')
            ->patchJson('/api/v1/notifications/read-all')
            ->assertOk()
            ->assertJsonPath('data.count', 2);

        $this->assertSame(0, Notification::where('user_id', $user->id)->unread()->count());
        $this->assertNull($otherNotification->fresh()->read_at);
    }
}
