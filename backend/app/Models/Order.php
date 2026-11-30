<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'auction_id', 'buyer_user_id', 'seller_id', 'status', 'payment_status',
        'shipping_status', 'currency', 'hammer_price_minor', 'subtotal_minor',
        'total_minor', 'discount_minor', 'coupon_code', 'tracking_reference',
        'shipping_address_snapshot', 'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'paid_at' => 'datetime',
            'shipping_address_snapshot' => 'array',
        ];
    }

    public function auction(): BelongsTo
    {
        return $this->belongsTo(Auction::class);
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_user_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(SellerProfile::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function feeLines(): HasMany
    {
        return $this->hasMany(OrderFeeLine::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    public function shipments(): HasMany
    {
        return $this->hasMany(Shipment::class);
    }

    public function disputes(): HasMany
    {
        return $this->hasMany(Dispute::class);
    }

    public function feedback(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(SellerFeedback::class);
    }

    public function isParticipant(User $user): bool
    {
        return $this->buyer_user_id === $user->id
            || $this->seller?->user_id === $user->id
            || $user->hasPermission('orders.read_all');
    }
}
