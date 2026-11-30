<?php

use App\Jobs\ActivateAuctions;
use App\Jobs\CloseAuction;
use App\Jobs\PublishOutboxEvents;
use App\Models\Auction;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::job(new ActivateAuctions)->everyMinute()->name('activate-due-auctions')->withoutOverlapping();

Schedule::call(function (): void {
    Auction::whereIn('status', ['active', 'extended'])
        ->where('ends_at', '<=', now())
        ->select('id')
        ->chunkById(100, function ($auctions): void {
            foreach ($auctions as $auction) {
                CloseAuction::dispatch($auction->id);
            }
        });
})->everyMinute()->name('close-due-auctions')->withoutOverlapping();

Schedule::job(new PublishOutboxEvents)->everyMinute()->name('publish-outbox-events')->withoutOverlapping();

Schedule::command('payments:reconcile')
    ->hourly()
    ->name('reconcile-payments')
    ->withoutOverlapping();

// Laravel provides this command; prune stale failed-job records weekly.
Schedule::command('queue:prune-failed --hours=168')
    ->weekly()
    ->name('prune-failed-jobs')
    ->withoutOverlapping();
