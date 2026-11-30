<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Auction;
use App\Models\Category;
use App\Models\Listing;
use App\Models\ListingImage;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ListingService
{
    public function __construct(private readonly AuditService $audit) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(SellerProfile $seller, array $data, bool $submit = false): Listing
    {
        return DB::transaction(function () use ($seller, $data, $submit): Listing {
            $category = Category::findOrFail($data['category_id']);

            if (! $category->is_active) {
                throw DomainException::unprocessable('The selected category is not active.', 'CATEGORY_INACTIVE');
            }

            $listing = Listing::create([
                'seller_id' => $seller->id,
                'category_id' => $category->id,
                'title' => $data['title'],
                'slug' => $this->uniqueSlug($data['title']),
                'description' => $data['description'],
                'condition' => $data['condition'] ?? null,
                'status' => 'draft',
                'currency' => 'CAD',
                'location_city' => $data['location_city'] ?? null,
                'location_province' => $data['location_province'] ?? null,
                'location_postal_prefix' => $data['location_postal_prefix'] ?? null,
                'shipping_available' => (bool) ($data['shipping_available'] ?? true),
                'pickup_available' => (bool) ($data['pickup_available'] ?? false),
                'shipping_cost_minor' => (int) ($data['shipping_cost_minor'] ?? 0),
                'shipping_service' => $data['shipping_service'] ?? null,
                'shipping_days' => isset($data['shipping_days']) ? (int) $data['shipping_days'] : null,
                'returns_accepted' => (bool) ($data['returns_accepted'] ?? false),
                'return_days' => (int) ($data['return_days'] ?? 30),
                'return_policy' => $data['return_policy'] ?? null,
            ]);

            Auction::create([
                'listing_id' => $listing->id,
                'status' => 'scheduled',
                'currency' => 'CAD',
                'starting_price_minor' => (int) $data['starting_price_minor'],
                'reserve_price_minor' => isset($data['reserve_price_minor'])
                    ? (int) $data['reserve_price_minor'] : null,
                'buy_now_price_minor' => isset($data['buy_now_price_minor'])
                    ? (int) $data['buy_now_price_minor'] : null,
                'allow_offers' => (bool) ($data['allow_offers'] ?? true),
                'current_price_minor' => 0,
                'bid_increment_minor' => (int) config('auction.bid_increment_minor', 100),
                'starts_at' => $data['starts_at'],
                'ends_at' => $data['ends_at'],
            ]);

            $this->storeImages($listing, $data['images'] ?? []);
            $this->audit->record('listing.created', 'listing', (string) $listing->id, ['title' => $listing->title]);

            if ($submit) {
                $this->submitForReview($listing);
            }

            return $listing->load('auction', 'images', 'category');
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Listing $listing, array $data): Listing
    {
        if (! in_array($listing->status, ['draft', 'rejected', 'pending_review'], true)) {
            throw DomainException::conflict('This listing can no longer be edited.', 'LISTING_NOT_EDITABLE');
        }

        if ($listing->auction?->bids()->exists()) {
            throw DomainException::conflict('Auction terms cannot be changed after bidding begins.', 'AUCTION_HAS_BIDS');
        }

        return DB::transaction(function () use ($listing, $data): Listing {
            $fillable = [
                'title', 'description', 'condition', 'location_city', 'location_province',
                'location_postal_prefix', 'shipping_cost_minor', 'shipping_service',
                'shipping_days', 'return_policy',
            ];

            $changes = array_intersect_key($data, array_flip($fillable));

            if (isset($data['category_id'])) {
                $category = Category::findOrFail($data['category_id']);

                if (! $category->is_active) {
                    throw DomainException::unprocessable('The selected category is not active.', 'CATEGORY_INACTIVE');
                }

                $changes['category_id'] = $category->id;
            }

            if (isset($data['title']) && $data['title'] !== $listing->title) {
                $changes['slug'] = $this->uniqueSlug($data['title'], $listing->id);
            }

            foreach (['shipping_available', 'pickup_available', 'returns_accepted'] as $flag) {
                if (array_key_exists($flag, $data)) {
                    $changes[$flag] = (bool) $data[$flag];
                }
            }

            $listing->fill($changes)->save();

            if (array_key_exists('return_days', $data) && $data['return_days'] !== null) {
                $changes['return_days'] = (int) $data['return_days'];
            }

            $auctionData = array_intersect_key($data, array_flip([
                'starting_price_minor', 'reserve_price_minor', 'starts_at', 'ends_at',
                'buy_now_price_minor', 'allow_offers',
            ]));

            if ($auctionData !== [] && $listing->auction !== null) {
                $listing->auction->fill($auctionData);

                if ($listing->auction->ends_at <= $listing->auction->starts_at) {
                    throw DomainException::unprocessable('Auction end time must be after start time.', 'INVALID_AUCTION_TIMING');
                }

                if ($listing->auction->reserve_price_minor !== null
                    && $listing->auction->reserve_price_minor < $listing->auction->starting_price_minor) {
                    throw DomainException::unprocessable('Reserve must not be below the starting price.', 'INVALID_RESERVE_PRICE');
                }

                $listing->auction->save();
            }

            $this->storeImages($listing, $data['images'] ?? []);
            $this->audit->record('listing.updated', 'listing', (string) $listing->id, []);

            return $listing->load('auction', 'images', 'category');
        });
    }

    /**
     * @param  array<int, UploadedFile>  $files
     */
    public function addImages(Listing $listing, array $files): Listing
    {
        $this->storeImages($listing, $files);
        $this->audit->record('listing.media_added', 'listing', (string) $listing->id);

        return $listing->load('auction', 'images', 'category');
    }

    public function submitForReview(Listing $listing): Listing
    {
        if (! in_array($listing->status, ['draft', 'rejected'], true)) {
            throw DomainException::conflict('Only draft or rejected listings can be submitted.', 'INVALID_LISTING_STATE');
        }

        if ($listing->images()->count() === 0) {
            throw DomainException::unprocessable('At least one image is required.', 'IMAGE_REQUIRED');
        }

        if ($listing->auction === null || $listing->auction->ends_at <= $listing->auction->starts_at) {
            throw DomainException::unprocessable('Auction timing is invalid.', 'INVALID_AUCTION_TIMING');
        }

        $listing->update(['status' => 'pending_review']);
        $this->audit->record('listing.submitted', 'listing', (string) $listing->id);

        return $listing->load('auction', 'images', 'category');
    }

    public function moderate(Listing $listing, string $action, User $actor, ?string $reason = null): Listing
    {
        $target = match ($action) {
            'approve' => 'published',
            'reject' => 'rejected',
            'pause' => 'paused',
            'remove' => 'removed',
            default => throw DomainException::unprocessable('Unknown moderation action.', 'INVALID_MODERATION_ACTION'),
        };

        $listing->update([
            'status' => $target,
            'published_at' => $target === 'published' ? ($listing->published_at ?? now()) : $listing->published_at,
        ]);

        $this->audit->record(
            'listing.moderated',
            'listing',
            (string) $listing->id,
            ['action' => $action],
            $reason,
            $actor,
        );

        return $listing->load('auction', 'images', 'category');
    }

    /**
     * @param  array<int, UploadedFile>  $files
     */
    private function storeImages(Listing $listing, array $files): void
    {
        foreach ($files as $index => $file) {
            if (! $file instanceof UploadedFile || ! $file->isValid()) {
                continue;
            }

            $path = $file->store('listings/'.$listing->id, 'public');

            ListingImage::create([
                'listing_id' => $listing->id,
                'path' => $path,
                'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
                'size_bytes' => $file->getSize(),
                'sort_order' => $listing->images()->count() + $index,
            ]);
        }
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'listing';
        $slug = $base;
        $suffix = 1;

        $query = Listing::withTrashed()->where('slug', $slug);

        if ($ignoreId !== null) {
            $query->where('id', '!=', $ignoreId);
        }

        while ($query->exists()) {
            $slug = $base.'-'.$suffix++;
            $query = Listing::withTrashed()->where('slug', $slug);

            if ($ignoreId !== null) {
                $query->where('id', '!=', $ignoreId);
            }
        }

        return $slug;
    }
}
