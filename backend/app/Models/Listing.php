<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Listing extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'seller_id', 'category_id', 'title', 'slug', 'description', 'condition',
        'status', 'currency', 'location_city', 'location_province',
        'location_postal_prefix', 'shipping_available', 'pickup_available',
        'shipping_cost_minor', 'published_at', 'returns_accepted', 'return_days',
        'return_policy', 'shipping_service', 'shipping_days',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'shipping_available' => 'boolean',
            'pickup_available' => 'boolean',
            'returns_accepted' => 'boolean',
            'return_days' => 'integer',
            'shipping_days' => 'integer',
        ];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerProfile::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ListingImage::class)->orderBy('sort_order');
    }

    public function auction(): HasOne
    {
        return $this->hasOne(Auction::class);
    }

    public function scopePublished($query): mixed
    {
        return $query->where('listings.status', 'published')->whereNotNull('listings.published_at');
    }
}
