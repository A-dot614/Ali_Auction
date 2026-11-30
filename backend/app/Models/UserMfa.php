<?php

namespace App\Models;

use Database\Factories\UserMfaFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class UserMfa extends Model
{
    /** @use HasFactory<UserMfaFactory> */
    use HasFactory;

    protected $table = 'user_mfa';

    protected $fillable = ['secret', 'enabled', 'confirmed_at'];

    protected $hidden = ['secret'];

    protected function casts(): array
    {
        return [
            'secret' => 'encrypted',
            'enabled' => 'boolean',
            'confirmed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function recoveryCodes(): HasMany
    {
        return $this->hasMany(MfaRecoveryCode::class, 'user_id', 'user_id');
    }
}
