<?php

namespace App\Jobs;

use App\Models\Notification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public array $backoff = [10, 30];

    public function __construct(public readonly int $notificationId) {}

    public function handle(): void
    {
        $notification = Notification::with('user')->find($this->notificationId);

        if ($notification === null || $notification->user === null) {
            return;
        }

        $body = $notification->body;

        if (is_array($notification->data) && isset($notification->data['url'])) {
            $body .= "\n\n".$notification->data['url'];
        }

        if (config('mail.default') === 'log' || app()->environment('testing')) {
            Log::info('Notification email', [
                'notification_id' => $notification->id,
                'type' => $notification->type,
            ]);

            return;
        }

        Mail::raw($body, function ($message) use ($notification): void {
            $message->to($notification->user->email)
                ->subject($notification->title);
        });
    }
}
