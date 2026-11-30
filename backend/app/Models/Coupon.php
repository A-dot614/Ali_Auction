<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    use HasFactory;

    protected $fillable = [
        'code', 'type', 'value', 'min_order_minor', 'max_uses', 'uses',
        'starts_at', 'ends_at', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'starts_at' => 'datetime',
            'ends_at' => 'datetime',
            'value' => 'integer',
            'min_order_minor' => 'integer',
            'uses' => 'integer',
        ];
    }

    public function scopeActive($query): mixed
    {
        return $query->where('is_active', true)
            ->where(fn ($builder) => $builder->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
            ->where(fn ($builder) => $builder->whereNull('ends_at')->orWhere('ends_at', '>=', now()));
    }

    public function discountFor(int $amountMinor): int
    {
        if ($this->type === 'percent') {
            return (int) floor($amountMinor * min($this->value, 100) / 100);
        }

        return min($this->value, $amountMinor);
    }
}
