<?php

namespace App\Console\Commands;

use App\Services\ProjectStatusReportService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

#[Signature('project-status:send')]
#[Description('Queues the project status report email to the configured stakeholders.')]
class ProjectStatusReportCommand extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(ProjectStatusReportService $report): int
    {
        $recipients = $report->recipients();

        if ($recipients === []) {
            $this->components->warn(
                'No project status recipients configured. Set PROJECT_STATUS_RECIPIENTS or update /admin/project-status.',
            );

            return self::FAILURE;
        }

        if ($report->buildPayload()['counts']['total'] === 0) {
            $this->components->warn('No project status items recorded, so there is nothing to report yet.');

            return self::SUCCESS;
        }

        $report->queue($recipients);

        $this->components->info(sprintf(
            'Project status report queued for %d recipient(s).',
            count($recipients),
        ));

        return self::SUCCESS;
    }
}
