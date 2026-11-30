<?php

namespace App\Jobs;

use App\Models\OutboxEvent;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class PublishOutboxEvents implements ShouldBeUnique, ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $uniqueFor = 120;

    public function uniqueId(): string
    {
        return 'publish-outbox';
    }

    public function handle(): void
    {
        OutboxEvent::whereNull('published_at')
            ->select('id', 'event_type', 'payload', 'attempts')
            ->chunkById(100, function ($events): void {
                foreach ($events as $event) {
                    Log::info('Outbox event published', [
                        'id' => $event->id,
                        'event_type' => $event->event_type,
                    ]);

                    $event->update([
                        'published_at' => now(),
                        'attempts' => $event->attempts + 1,
                    ]);
                }
            });
    }
}
