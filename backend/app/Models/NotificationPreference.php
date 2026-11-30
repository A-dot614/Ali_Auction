<?php

namespace App\Models;

use Database\Factories\NotificationPreferenceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'email_enabled', 'outbid', 'auction_result', 'auction_extended',
    'payment', 'shipping', 'dispute', 'marketing',
])]
class NotificationPreference extends Model
{
    /** @use HasFactory<NotificationPreferenceFactory> */
    use HasFactory;

    protected $attributes = [
        'email_enabled' => true,
        'outbid' => true,
        'auction_result' => true,
        'auction_extended' => true,
        'payment' => true,
        'shipping' => true,
        'dispute' => true,
        'marketing' => false,
    ];

    protected function casts(): array
    {
        return [
            'email_enabled' => 'boolean',
            'outbid' => 'boolean',
            'auction_result' => 'boolean',
            'auction_extended' => 'boolean',
            'payment' => 'boolean',
            'shipping' => 'boolean',
            'dispute' => 'boolean',
            'marketing' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public static function forUser(User $user): self
    {
        $preferences = static::firstOrNew(['user_id' => $user->id]);

        if (! $preferences->exists) {
            $preferences->user()->associate($user);
            $preferences->save();
        }

        return $preferences;
    }

    /**
     * @return array<string, bool>
     */
    public function toPreferencesArray(): array
    {
        return [
            'email_enabled' => (bool) $this->email_enabled,
            'outbid' => (bool) $this->outbid,
            'auction_result' => (bool) $this->auction_result,
            'auction_extended' => (bool) $this->auction_extended,
            'payment' => (bool) $this->payment,
            'shipping' => (bool) $this->shipping,
            'dispute' => (bool) $this->dispute,
            'marketing' => (bool) $this->marketing,
        ];
    }
}
