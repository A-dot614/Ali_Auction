<?php

namespace App\Jobs;

use App\Services\ProjectStatusReportService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SendProjectStatusReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public array $backoff = [10, 30];

    /**
     * @param  list<string>  $recipients
     */
    public function __construct(public readonly array $recipients) {}

    public function handle(ProjectStatusReportService $report): void
    {
        if ($this->recipients === []) {
            return;
        }

        if (config('mail.default') === 'log' || app()->environment('testing')) {
            Log::info('Project status report email', [
                'recipient_count' => count($this->recipients),
            ]);

            return;
        }

        $report->deliver($this->recipients);
    }
}
