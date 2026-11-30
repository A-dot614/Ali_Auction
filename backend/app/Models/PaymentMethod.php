<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentMethod extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'brand', 'last4', 'exp_month', 'exp_year', 'holder_name',
        'billing_postal', 'token', 'is_default',
    ];

    protected $hidden = ['token'];

    protected function casts(): array
    {
        return [
            'is_default' => 'boolean',
            'exp_month' => 'integer',
            'exp_year' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isExpired(): bool
    {
        $expiresAt = \Illuminate\Support\Carbon::create($this->exp_year, $this->exp_month, 1)->endOfMonth();

        return $expiresAt->isPast();
    }

    public function label(): string
    {
        return strtoupper($this->brand).' •••• '.$this->last4;
    }
}
