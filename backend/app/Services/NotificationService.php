<?php

namespace App\Services;

use App\Jobs\SendNotification;
use App\Models\Notification;
use App\Models\NotificationPreference;
use App\Models\User;

class NotificationService
{
    private const PREFERENCE_MAP = [
        'auction.outbid' => 'outbid',
        'auction.won' => 'auction_result',
        'auction.lost' => 'auction_result',
        'auction.sold' => 'auction_result',
        'auction.extended' => 'auction_extended',
        'payment.captured' => 'payment',
    ];

    public function notify(
        User $user,
        string $type,
        string $title,
        string $body,
        array $data = [],
        bool $sendEmail = true,
    ): ?Notification {
        $preferences = NotificationPreference::forUser($user);
        $preferenceKey = $this->preferenceKey($type);

        if ($preferenceKey !== null && ! (bool) $preferences->{$preferenceKey}) {
            return null;
        }

        $notification = Notification::create([
            'user_id' => $user->id,
            'type' => $type,
            'title' => $title,
            'body' => $body,
            'data' => $data,
        ]);

        if ($sendEmail && (bool) $preferences->email_enabled) {
            SendNotification::dispatch($notification->id)->afterCommit();
        }

        return $notification;
    }

    /**
     * @param  iterable<User>  $users
     */
    public function notifyMany(iterable $users, string $type, string $title, string $body, array $data = []): void
    {
        foreach ($users as $user) {
            $this->notify($user, $type, $title, $body, $data);
        }
    }

    private function preferenceKey(string $type): ?string
    {
        if (isset(self::PREFERENCE_MAP[$type])) {
            return self::PREFERENCE_MAP[$type];
        }

        return match (true) {
            str_starts_with($type, 'shipping.') => 'shipping',
            str_starts_with($type, 'dispute.') => 'dispute',
            default => null,
        };
    }
}
