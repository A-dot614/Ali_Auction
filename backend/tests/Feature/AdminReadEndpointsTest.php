<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\AuditLog;
use App\Models\Bid;
use App\Models\Dispute;
use App\Models\Listing;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class AdminReadEndpointsTest extends TestCase
{
    public function test_moderator_can_list_and_filter_auctions(): void
    {
        $activeListing = Listing::factory()->create(['status' => 'published', 'title' => 'Modern Lamp']);
        Auction::factory()->create(['listing_id' => $activeListing->id, 'status' => 'active']);
        $soldListing = Listing::factory()->create(['status' => 'published', 'title' => 'Vintage Watch']);
        $sold = Auction::factory()->create(['listing_id' => $soldListing->id, 'status' => 'closed_sold']);

        $moderator = $this->staff('moderator');

        $this->actingAs($moderator, 'sanctum')
            ->getJson('/api/v1/admin/auctions')
            ->assertOk()
            ->assertJsonPath('meta.pagination.total', 2);

        $this->actingAs($moderator, 'sanctum')
            ->getJson('/api/v1/admin/auctions?status=closed_sold&q=Vintage')
            ->assertOk()
            ->assertJsonPath('data.0.id', $sold->id);

        $pendingListing = Listing::factory()->create(['status' => 'pending_review', 'title' => 'Draft Camera']);
        $pendingAuction = Auction::factory()->create([
            'listing_id' => $pendingListing->id,
            'status' => 'scheduled',
        ]);

        $this->actingAs($moderator, 'sanctum')
            ->getJson('/api/v1/admin/auctions?listing_status=pending_review')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $pendingAuction->id);

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->getJson('/api/v1/admin/auctions')
            ->assertForbidden();
    }

    public function test_admin_overview_includes_operational_metrics_and_monthly_revenue(): void
    {
        Order::factory()->create([
            'status' => 'paid',
            'payment_status' => 'paid',
            'paid_at' => now(),
            'total_minor' => 12345,
            'hammer_price_minor' => 12000,
        ]);

        $response = $this->actingAs($this->staff('admin'), 'sanctum')
            ->getJson('/api/v1/admin/overview')
            ->assertOk()
            ->assertJsonPath('data.paid_orders', 1)
            ->assertJsonPath('data.revenue_minor', 12345)
            ->assertJsonCount(6, 'data.orders_by_month')
            ->assertJsonStructure([
                'data' => [
                    'new_users_30d',
                    'pending_verifications',
                    'failed_jobs',
                    'orders_by_month' => ['*' => ['month', 'orders', 'revenue_minor']],
                    'recent_orders' => ['*' => ['id', 'tracking_reference', 'status', 'payment_status', 'total_minor']],
                ],
            ]);

        $this->assertSame(now()->format('Y-m'), $response->json('data.orders_by_month.5.month'));
        $this->assertSame(12345, $response->json('data.orders_by_month.5.revenue_minor'));
    }

    public function test_admin_user_detail_includes_real_counts_and_profile_status(): void
    {
        $target = User::factory()->create();
        $seller = SellerProfile::factory()->create([
            'user_id' => $target->id,
            'status' => 'active',
            'verification_status' => 'verified',
        ]);
        Listing::factory()->count(2)->create(['seller_id' => $seller->id]);
        Bid::factory()->create(['bidder_user_id' => $target->id]);
        $order = Order::factory()->create(['buyer_user_id' => $target->id]);
        Dispute::factory()->create(['order_id' => $order->id, 'opened_by' => $target->id]);

        $this->actingAs($this->staff('admin'), 'sanctum')
            ->getJson("/api/v1/admin/users/{$target->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $target->id)
            ->assertJsonPath('data.counts.listings', 2)
            ->assertJsonPath('data.counts.seller_profile_status', 'active')
            ->assertJsonPath('data.counts.bids', 1)
            ->assertJsonPath('data.counts.orders', 1)
            ->assertJsonPath('data.counts.disputes', 1);
    }

    public function test_support_can_read_seller_verifications_without_write_action(): void
    {
        $seller = SellerProfile::factory()->create(['verification_status' => 'pending_review']);

        $response = $this->actingAs($this->staff('support'), 'sanctum')
            ->getJson('/api/v1/admin/seller-verifications')
            ->assertOk()
            ->assertJsonPath('data.0.store_name', $seller->store_name)
            ->assertJsonPath('data.0.verification_status', 'pending_review')
            ->assertJsonPath('data.0.user.id', $seller->user_id);

        $this->assertArrayHasKey('status', $response->json('data.0'));

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->getJson('/api/v1/admin/seller-verifications')
            ->assertForbidden();
    }

    public function test_failed_jobs_endpoint_never_exposes_payload(): void
    {
        DB::table('failed_jobs')->insert([
            'uuid' => (string) Str::uuid(),
            'connection' => 'redis',
            'queue' => 'default',
            'payload' => '{"password":"super-secret"}',
            'exception' => 'RuntimeException: job failed at /srv/app/vendor/acme/Worker.php:42 for owner@example.com '
                .'with pk_test_ABCDEFGHIJKLMNOPQRSTUVWXYZ and SELECT * FROM users WHERE email = "owner@example.com" '
                .'and token='.str_repeat('a', 80).' via https://verify.test/?signature=abc123',
            'failed_at' => now(),
        ]);

        $response = $this->actingAs($this->staff('admin'), 'sanctum')
            ->getJson('/api/v1/admin/failed-jobs')
            ->assertOk()
            ->assertJsonPath('data.0.connection', 'redis')
            ->assertJsonPath('data.0.queue', 'default');

        $exception = $response->json('data.0.exception');
        $this->assertStringContainsString('RuntimeException: job failed', $exception);
        $this->assertStringNotContainsString('/srv/app/vendor/acme/Worker.php', $exception);
        $this->assertStringNotContainsString('owner@example.com', $exception);
        $this->assertStringNotContainsString('pk_test_ABCDEFGHIJKLMNOPQRSTUVWXYZ', $exception);
        $this->assertStringNotContainsString('SELECT * FROM users', $exception);
        $this->assertStringNotContainsString(str_repeat('a', 80), $exception);
        $this->assertStringNotContainsString('signature=abc123', $exception);
        $this->assertLessThanOrEqual(260, mb_strlen($exception));

        $this->assertSame(['id', 'connection', 'queue', 'exception', 'failed_at'], array_keys($response->json('data.0')));

        $this->actingAs($this->staff('moderator'), 'sanctum')
            ->getJson('/api/v1/admin/failed-jobs')
            ->assertForbidden();
    }

    public function test_finance_can_read_payment_summaries(): void
    {
        $order = Order::factory()->create();
        PaymentTransaction::factory()->captured()->create([
            'order_id' => $order->id,
            'provider' => 'stripe',
            'amount_minor' => 12345,
        ]);

        $this->actingAs($this->staff('finance'), 'sanctum')
            ->getJson('/api/v1/admin/payments')
            ->assertOk()
            ->assertJsonPath('data.0.order_id', $order->id)
            ->assertJsonPath('data.0.order_reference', $order->tracking_reference)
            ->assertJsonPath('data.0.provider', 'stripe')
            ->assertJsonPath('data.0.amount_minor', 12345);

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->getJson('/api/v1/admin/payments')
            ->assertForbidden();
    }

    public function test_audit_logs_support_all_optional_filters(): void
    {
        $actor = User::factory()->create();
        $otherActor = User::factory()->create();
        $matching = AuditLog::factory()->create([
            'actor_user_id' => $actor->id,
            'action' => 'shipment.created',
            'target_type' => 'shipment',
            'target_id' => '12',
            'created_at' => now(),
        ]);
        AuditLog::factory()->create([
            'actor_user_id' => $otherActor->id,
            'action' => 'shipment.created',
            'target_type' => 'shipment',
            'target_id' => '13',
            'created_at' => now(),
        ]);
        AuditLog::factory()->create([
            'actor_user_id' => $actor->id,
            'action' => 'listing.approved',
            'target_type' => 'listing',
            'target_id' => '14',
            'created_at' => now()->subDays(10),
        ]);

        $query = http_build_query([
            'actor_id' => $actor->id,
            'action' => 'shipment.created',
            'target_type' => 'shipment',
            'target_id' => '12',
            'date_from' => now()->subDay()->toDateString(),
            'date_to' => now()->addDay()->toDateString(),
        ]);

        $this->actingAs($this->staff('admin'), 'sanctum')
            ->getJson("/api/v1/admin/audit-logs?{$query}")
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $matching->id)
            ->assertJsonPath('data.0.action', 'shipment.created');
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
