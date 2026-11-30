<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Offer extends Model
{
    use HasFactory;

    public const STATUSES = ['pending', 'countered', 'accepted', 'declined', 'withdrawn', 'expired'];

    protected $fillable = [
        'auction_id', 'buyer_user_id', 'amount_minor', 'currency', 'status', 'message',
        'counter_amount_minor', 'responded_by', 'responded_at', 'expires_at', 'order_id',
    ];

    protected function casts(): array
    {
        return [
            'responded_at' => 'datetime',
            'expires_at' => 'datetime',
            'amount_minor' => 'integer',
            'counter_amount_minor' => 'integer',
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

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
