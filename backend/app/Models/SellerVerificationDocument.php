<?php

namespace App\Models;

use Database\Factories\SellerVerificationDocumentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SellerVerificationDocument extends Model
{
    /** @use HasFactory<SellerVerificationDocumentFactory> */
    use HasFactory;

    protected $fillable = [
        'seller_profile_id', 'document_type', 'disk', 'path', 'original_filename',
        'mime_type', 'size_bytes', 'checksum_sha256', 'status', 'rejection_reason',
        'submitted_at', 'reviewed_at', 'reviewed_by',
    ];

    protected function casts(): array
    {
        return [
            'submitted_at' => 'datetime',
            'reviewed_at' => 'datetime',
        ];
    }

    public function sellerProfile(): BelongsTo
    {
        return $this->belongsTo(SellerProfile::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
