<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderFeeLine extends Model
{
    use HasFactory;

    public $timestamps = false;

    public const CREATED_AT = 'created_at';

    protected $fillable = [
        'order_id', 'fee_code', 'description', 'amount_minor', 'currency',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
