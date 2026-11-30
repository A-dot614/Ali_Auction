<?php

namespace Tests\Feature;

use App\Models\Listing;
use App\Models\Notification;
use App\Models\Order;
use App\Models\Role;
use App\Models\User;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    public function test_user_cannot_view_another_users_order(): void
    {
        $order = Order::factory()->create();
        $otherUser = User::factory()->create();

        $this->actingAs($otherUser, 'sanctum')
            ->getJson("/api/v1/orders/{$order->id}")
            ->assertForbidden();
    }

    public function test_buyer_can_view_own_order(): void
    {
        $order = Order::factory()->create();
        $buyer = $order->buyer;

        $this->actingAs($buyer, 'sanctum')
            ->getJson("/api/v1/orders/{$order->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $order->id);
    }

    public function test_admin_can_view_audit_logs(): void
    {
        $admin = User::factory()->create();
        $admin->roles()->attach(Role::where('slug', 'admin')->firstOrCreate(['slug' => 'admin'], ['name' => 'Admin']));

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/admin/audit-logs')
            ->assertOk();
    }

    public function test_non_admin_cannot_view_audit_logs(): void
    {
        $buyer = User::factory()->create();

        $this->actingAs($buyer, 'sanctum')
            ->getJson('/api/v1/admin/audit-logs')
            ->assertForbidden();
    }

    public function test_user_cannot_update_another_users_listing(): void
    {
        $listing = Listing::factory()->create();
        $otherUser = User::factory()->create();

        $this->actingAs($otherUser, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", ['title' => 'Hacked'])
            ->assertForbidden();
    }

    public function test_seller_can_update_own_listing(): void
    {
        $listing = Listing::factory()->create(['status' => 'draft', 'published_at' => null]);
        $sellerUser = $listing->seller->user;

        $this->actingAs($sellerUser, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", ['title' => 'Updated Title'])
            ->assertOk()
            ->assertJsonPath('data.title', 'Updated Title');
    }

    public function test_unauthenticated_user_cannot_access_me(): void
    {
        $this->getJson('/api/v1/me')->assertUnauthorized();
    }

    public function test_user_cannot_mark_another_users_notification_as_read(): void
    {
        $notification = Notification::factory()->create();
        $otherUser = User::factory()->create();

        $this->actingAs($otherUser, 'sanctum')
            ->patchJson("/api/v1/notifications/{$notification->id}/read")
            ->assertNotFound();
    }
}
