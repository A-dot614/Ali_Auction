<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ProjectStatusItem extends Model
{
    use HasFactory;

    public const STATUS_DONE = 'done';

    public const STATUS_IN_PROGRESS = 'in_progress';

    protected $fillable = [
        'title', 'detail', 'status', 'area', 'created_by',
    ];

    protected function casts(): array
    {
        return [];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Order the report so completed work reads before work still underway.
     */
    public function scopeForReport(Builder $query): Builder
    {
        return $query->orderByRaw("CASE WHEN status = 'done' THEN 0 ELSE 1 END")
            ->orderByDesc('created_at');
    }
}
