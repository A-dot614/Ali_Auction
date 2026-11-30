<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SellerSubscription extends Model
{
    use HasFactory;

    protected $fillable = [
        'seller_profile_id', 'subscription_plan_id', 'status',
        'provider_subscription_id', 'current_period_end',
    ];

    protected function casts(): array
    {
        return ['current_period_end' => 'datetime'];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerProfile::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class);
    }
}
