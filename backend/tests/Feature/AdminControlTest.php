<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Category;
use App\Models\Coupon;
use App\Models\Listing;
use App\Models\Role;
use App\Models\User;
use Tests\TestCase;

class AdminControlTest extends TestCase
{
    private function admin(): User
    {
        $role = Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Admin']);
        $user = User::factory()->create();
        $user->roles()->attach($role);

        return $user;
    }

    public function test_admin_can_create_and_update_a_user_with_roles(): void
    {
        $admin = $this->admin();
        $sellerRole = Role::firstOrCreate(['slug' => 'seller'], ['name' => 'Seller']);
        Role::firstOrCreate(['slug' => 'buyer'], ['name' => 'Buyer']);

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/v1/admin/users', [
            'name' => 'Managed Seller',
            'email' => 'managed.seller@example.com',
            'status' => 'active',
            'roles' => [$sellerRole->slug],
        ])->assertCreated()
            ->assertJsonStructure(['data' => ['id'], 'data' => ['temporary_password']])
            ->json('data');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/users/{$created['id']}", [
                'name' => 'Renamed Seller',
                'status' => 'suspended',
                'roles' => ['buyer'],
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Renamed Seller')
            ->assertJsonPath('data.status', 'suspended');

        $this->actingAs($admin, 'sanctum')
            ->postJson("/api/v1/admin/users/{$created['id']}/reset-password")
            ->assertOk()
            ->assertJsonStructure(['data' => ['temporary_password']]);
    }

    public function test_admin_can_manage_listings_categories_settings_and_coupons(): void
    {
        $admin = $this->admin();
        $listing = Listing::factory()->create();
        Auction::factory()->create(['listing_id' => $listing->id]);

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/listings/{$listing->id}", [
                'title' => 'Admin edited title',
                'status' => 'published',
                'buy_now_price_minor' => 25000,
                'allow_offers' => true,
                'returns_accepted' => true,
                'return_days' => 14,
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Admin edited title');

        $this->assertDatabaseHas('auctions', [
            'listing_id' => $listing->id,
            'buy_now_price_minor' => 25000,
        ]);

        $category = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/categories', ['name' => 'Studio Pottery'])
            ->assertCreated()
            ->json('data');

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/v1/admin/categories/{$category['id']}", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/v1/admin/settings', [
                'values' => [
                    'fees.rules_approved' => true,
                    'fees.buyer_premium_basis_points' => 500,
                    'marketplace.support_email' => 'help@example.test',
                ],
            ])
            ->assertOk();

        $this->assertSame(
            500,
            $this->actingAs($admin, 'sanctum')->getJson('/api/v1/admin/settings')->json('data.values')['fees.buyer_premium_basis_points'],
        );

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/admin/coupons', [
                'code' => 'SAVE15',
                'type' => 'percent',
                'value' => 15,
            ])
            ->assertCreated()
            ->assertJsonPath('data.code', 'SAVE15');

        $this->assertSame(1, Coupon::where('code', 'SAVE15')->count());
        $this->assertSame(1, Category::where('slug', 'studio-pottery')->count());
    }

    public function test_non_admin_cannot_use_the_admin_control_plane(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/v1/admin/users', [
                'name' => 'Intruder',
                'email' => 'intruder@example.com',
                'status' => 'active',
                'roles' => ['buyer'],
            ])
            ->assertForbidden();

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/admin/settings')
            ->assertForbidden();
    }
}
