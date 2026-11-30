<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class SellerProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'seller_type', 'legal_name', 'store_name', 'store_slug',
        'description', 'payout_provider_account_id', 'status',
        'stripe_account_id', 'stripe_onboarding_status', 'stripe_charges_enabled',
        'stripe_payouts_enabled', 'stripe_onboarding_completed_at',
    ];

    protected function casts(): array
    {
        return [
            'stripe_charges_enabled' => 'boolean',
            'stripe_payouts_enabled' => 'boolean',
            'stripe_onboarding_completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function listings(): HasMany
    {
        return $this->hasMany(Listing::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function subscription(): HasOne
    {
        return $this->hasOne(SellerSubscription::class);
    }

    public function verificationDocuments(): HasMany
    {
        return $this->hasMany(SellerVerificationDocument::class);
    }
}
