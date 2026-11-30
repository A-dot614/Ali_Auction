<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Category;
use App\Models\Listing;
use App\Models\ListingImage;
use App\Models\Permission;
use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ListingFlowTest extends TestCase
{
    public function test_categories_endpoint_returns_active_categories(): void
    {
        Category::factory()->count(3)->create();
        Category::factory()->create(['is_active' => false]);

        $this->getJson('/api/v1/categories')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_published_listings_with_auctions_are_publicly_visible(): void
    {
        $listings = Listing::factory()->count(2)->create([
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);

        foreach ($listings as $listing) {
            Auction::factory()->create(['listing_id' => $listing->id]);
        }

        Listing::factory()->create(['status' => 'draft', 'published_at' => null]);

        $this->getJson('/api/v1/listings')
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_seller_can_create_listing(): void
    {
        Storage::fake('public');

        $seller = SellerProfile::factory()->create();
        $category = Category::factory()->create();

        $response = $this->actingAs($seller->user, 'sanctum')
            ->withHeader('Accept', 'application/json')
            ->post('/api/v1/listings', [
                'category_id' => $category->id,
                'title' => 'My New Listing',
                'description' => 'A great item in excellent condition.',
                'condition' => 'good',
                'starting_price_minor' => 10000,
                'starts_at' => now()->addHour()->toIso8601String(),
                'ends_at' => now()->addDays(2)->toIso8601String(),
                'images' => [UploadedFile::fake()->image('item.jpg')],
            ]);

        $response->assertCreated()->assertJsonPath('data.title', 'My New Listing');

        $this->assertDatabaseHas('listings', [
            'seller_id' => $seller->id,
            'title' => 'My New Listing',
            'status' => 'draft',
        ]);
    }

    public function test_non_seller_cannot_create_listing(): void
    {
        Storage::fake('public');

        $buyer = User::factory()->create();
        $category = Category::factory()->create();

        $this->actingAs($buyer, 'sanctum')
            ->withHeader('Accept', 'application/json')
            ->post('/api/v1/listings', [
                'category_id' => $category->id,
                'title' => 'Attempted Listing',
                'description' => 'Should be rejected.',
                'starting_price_minor' => 10000,
                'starts_at' => now()->addHour()->toIso8601String(),
                'ends_at' => now()->addDays(2)->toIso8601String(),
                'images' => [UploadedFile::fake()->image('item.jpg')],
            ])->assertForbidden()
            ->assertJsonPath('error.code', 'SELLER_PROFILE_REQUIRED');
    }

    public function test_listing_creation_validates_required_fields(): void
    {
        $seller = SellerProfile::factory()->create();

        $this->actingAs($seller->user, 'sanctum')->postJson('/api/v1/listings', [])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR');
    }

    public function test_seller_can_submit_listing_for_review(): void
    {
        $listing = Listing::factory()->create(['status' => 'draft', 'published_at' => null]);
        ListingImage::factory()->create(['listing_id' => $listing->id]);
        Auction::factory()->create(['listing_id' => $listing->id]);

        $this->actingAs($listing->seller->user, 'sanctum')
            ->postJson("/api/v1/listings/{$listing->id}/submit-for-review")
            ->assertOk();

        $this->assertDatabaseHas('listings', [
            'id' => $listing->id,
            'status' => 'pending_review',
        ]);
    }

    public function test_moderator_can_approve_listing(): void
    {
        $listing = Listing::factory()->create(['status' => 'pending_review']);
        $moderator = User::factory()->create();
        $role = Role::firstOrCreate(['slug' => 'moderator'], ['name' => 'Moderator']);
        $permission = Permission::firstOrCreate(['slug' => 'listings.moderate'], ['name' => 'Listings moderate']);
        $role->permissions()->sync([$permission->id]);
        $moderator->roles()->attach($role);

        $this->actingAs($moderator, 'sanctum')
            ->postJson("/api/v1/admin/listings/{$listing->id}/moderate", [
                'action' => 'approve',
                'reason' => 'Meets marketplace guidelines.',
            ])
            ->assertOk();

        $this->assertDatabaseHas('listings', [
            'id' => $listing->id,
            'status' => 'published',
        ]);
    }

    public function test_listings_can_be_sorted_by_auction_price_and_end_time_without_column_collision(): void
    {
        $first = Listing::factory()->create([
            'status' => 'published',
            'published_at' => now()->subDays(2),
        ]);
        $second = Listing::factory()->create([
            'status' => 'published',
            'published_at' => now()->subDay(),
        ]);

        // Create an extra auction first so listing IDs and auction IDs differ.
        $otherListing = Listing::factory()->create([
            'status' => 'draft',
            'published_at' => null,
        ]);
        Auction::factory()->create(['listing_id' => $otherListing->id]);

        Auction::factory()->create([
            'listing_id' => $first->id,
            'current_price_minor' => 5000,
            'ends_at' => now()->addDays(5),
        ]);
        Auction::factory()->create([
            'listing_id' => $second->id,
            'current_price_minor' => 2000,
            'ends_at' => now()->addDay(),
        ]);

        $this->getJson('/api/v1/listings?sort=price_asc&status=published')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $second->id)
            ->assertJsonPath('data.0.status', 'published')
            ->assertJsonPath('data.1.id', $first->id);

        $this->getJson('/api/v1/listings?sort=price_desc')
            ->assertOk()
            ->assertJsonPath('data.0.id', $first->id)
            ->assertJsonPath('data.1.id', $second->id);

        $this->getJson('/api/v1/listings?sort=ending_soon')
            ->assertOk()
            ->assertJsonPath('data.0.id', $second->id)
            ->assertJsonPath('data.1.id', $first->id);

        $this->actingAs($otherListing->seller->user, 'sanctum')
            ->getJson('/api/v1/listings?mine=1&status=draft&sort=price_asc')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $otherListing->id)
            ->assertJsonPath('data.0.status', 'draft');

        $this->getJson('/api/v1/listings?sort=price_asc&q='.urlencode($first->title).'&per_page=1&page=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $first->id)
            ->assertJsonPath('meta.pagination.total', 1);

        $this->getJson('/api/v1/listings?sort=price_asc&per_page=1&page=2')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $first->id)
            ->assertJsonPath('meta.pagination.current_page', 2)
            ->assertJsonPath('meta.pagination.total', 2);
    }

    public function test_listing_update_rejects_inactive_category_invalid_dates_and_reserve_below_starting_price(): void
    {
        $listing = Listing::factory()->create(['status' => 'pending_review', 'title' => 'Original Title']);
        $auction = Auction::factory()->create([
            'listing_id' => $listing->id,
            'starting_price_minor' => 5000,
            'reserve_price_minor' => 7000,
            'starts_at' => now()->addHour(),
            'ends_at' => now()->addDays(2),
        ]);
        $inactiveCategory = Category::factory()->create(['is_active' => false]);

        $this->actingAs($listing->seller->user, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", [
                'category_id' => $inactiveCategory->id,
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'CATEGORY_INACTIVE');

        $this->actingAs($listing->seller->user, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", [
                'ends_at' => $auction->starts_at->copy()->subMinute()->toIso8601String(),
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_AUCTION_TIMING');

        $this->actingAs($listing->seller->user, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", [
                'starts_at' => $auction->ends_at->copy()->addMinute()->toIso8601String(),
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_AUCTION_TIMING');

        $this->actingAs($listing->seller->user, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", [
                'reserve_price_minor' => 4000,
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_RESERVE_PRICE');

        // Updating starting price above existing reserve must fail and roll back listing changes.
        $this->actingAs($listing->seller->user, 'sanctum')
            ->patchJson("/api/v1/listings/{$listing->id}", [
                'title' => 'Should Roll Back',
                'starting_price_minor' => 8000,
            ])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'INVALID_RESERVE_PRICE');

        $this->assertDatabaseHas('listings', [
            'id' => $listing->id,
            'title' => 'Original Title',
        ]);
    }
}
