<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Bid;
use App\Models\Listing;
use App\Models\User;
use Database\Seeders\DemoDataSeeder;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    public function test_demo_accounts_cannot_be_seeded_in_production(): void
    {
        config(['app.env' => 'production', 'auction.allow_demo_seeding' => false]);

        $this->expectException(\RuntimeException::class);

        app(DemoDataSeeder::class)->run();
    }

    public function test_suspended_account_cannot_use_authenticated_endpoints(): void
    {
        $user = User::factory()->suspended()->create();

        $this->actingAs($user, 'sanctum')->getJson('/api/v1/me')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'ACCOUNT_NOT_ACTIVE');
    }

    public function test_closed_account_cannot_use_authenticated_endpoints(): void
    {
        $user = User::factory()->create(['status' => 'closed']);

        $this->actingAs($user, 'sanctum')->getJson('/api/v1/me')
            ->assertForbidden()
            ->assertJsonPath('error.code', 'ACCOUNT_NOT_ACTIVE');
    }

    public function test_pending_verification_account_can_still_load_its_account(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user, 'sanctum')->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }

    public function test_security_headers_are_added_to_api_responses(): void
    {
        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }

    public function test_registration_response_does_not_expose_verification_url(): void
    {
        config(['app.debug' => true]);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Test Buyer',
            'email' => 'new-buyer@example.com',
            'password' => 'secure-password-123',
            'password_confirmation' => 'secure-password-123',
        ]);

        $response->assertCreated()
            ->assertJsonMissingPath('meta.verification_url');
    }

    public function test_my_bids_endpoint_returns_only_the_authenticated_users_bids(): void
    {
        $auction = Auction::factory()->create([
            'status' => 'active',
            'currency' => 'CAD',
            'starting_price_minor' => 10000,
            'current_price_minor' => 10500,
            'bid_increment_minor' => 100,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addDay(),
        ]);
        $mine = User::factory()->create();
        $other = User::factory()->create();

        Bid::factory()->create([
            'auction_id' => $auction->id,
            'bidder_user_id' => $mine->id,
            'amount_minor' => 10000,
            'accepted_at' => now(),
        ]);
        Bid::factory()->create([
            'auction_id' => $auction->id,
            'bidder_user_id' => $other->id,
            'amount_minor' => 10500,
            'accepted_at' => now(),
        ]);

        $response = $this->actingAs($mine, 'sanctum')->getJson('/api/v1/me/bids');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.amount_minor', 10000)
            ->assertJsonPath('data.0.is_leading', false);
    }

    public function test_unpublished_auction_details_are_not_exposed_to_guests(): void
    {
        $listing = Listing::factory()->create(['status' => 'draft']);
        $auction = Auction::factory()->create(['listing_id' => $listing->id, 'status' => 'scheduled']);

        $this->getJson("/api/v1/auctions/{$auction->id}")->assertNotFound();
        $this->getJson("/api/v1/auctions/{$auction->id}/bids")->assertNotFound();
    }

    public function test_unsupported_webhook_provider_is_rejected(): void
    {
        config(['payments.webhook_secret' => 'test-secret']);

        $this->postJson('/api/v1/webhooks/payments/unknown', [
            'id' => 'evt_unknown_provider',
            'type' => 'payment_intent.succeeded',
        ], [
            'X-Webhook-Timestamp' => (string) time(),
            'X-Signature' => 'v1=anything',
        ])->assertUnprocessable()
            ->assertJsonPath('error.code', 'UNSUPPORTED_PAYMENT_PROVIDER');
    }
}
