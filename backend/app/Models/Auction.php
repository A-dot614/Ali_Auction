<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

class Auction extends Model
{
    use HasFactory;

    protected $fillable = [
        'listing_id', 'status', 'currency', 'starting_price_minor',
        'reserve_price_minor', 'buy_now_price_minor', 'allow_offers',
        'current_price_minor', 'bid_increment_minor',
        'extension_count', 'starts_at', 'ends_at', 'winning_bid_id', 'closed_at',
        'extension_threshold_seconds', 'extension_duration_seconds',
        'max_extensions', 'original_ends_at',
    ];

    protected function casts(): array
    {
        return [
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'original_ends_at' => 'datetime',
            'closed_at' => 'datetime',
            'allow_offers' => 'boolean',
        ];
    }

    public function listing(): BelongsTo
    {
        return $this->belongsTo(Listing::class);
    }

    public function bids(): HasMany
    {
        return $this->hasMany(Bid::class)->orderByDesc('accepted_at');
    }

    public function winningBid(): BelongsTo
    {
        return $this->belongsTo(Bid::class, 'winning_bid_id');
    }

    public function order(): HasOne
    {
        return $this->hasOne(Order::class);
    }

    public function watchers(): HasMany
    {
        return $this->hasMany(WatchlistItem::class);
    }

    public function offers(): HasMany
    {
        return $this->hasMany(Offer::class);
    }

    public function hasBuyNow(): bool
    {
        return $this->buy_now_price_minor !== null && $this->buy_now_price_minor > 0;
    }

    public function isOpenAt(Carbon $now): bool
    {
        return in_array($this->status, ['active', 'extended'], true)
            && $this->starts_at->lessThanOrEqualTo($now)
            && $this->ends_at->greaterThan($now);
    }

    public function minimumNextBidMinor(): int
    {
        if ($this->current_price_minor <= 0) {
            return $this->starting_price_minor;
        }

        return $this->current_price_minor + $this->bid_increment_minor;
    }
}
