<?php

namespace App\Http\Controllers\Api\V1;

use App\Exceptions\DomainException;
use App\Http\ApiResponse;
use App\Http\Controllers\Controller;
use App\Models\ProjectStatusItem;
use App\Services\AuditService;
use App\Services\ProjectStatusReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Maintains the project status digest (what is finished, what is underway)
 * and the stakeholder list it is emailed to. Every mutation is audit-logged.
 */
class ProjectStatusController extends Controller
{
    public function __construct(
        private readonly ProjectStatusReportService $report,
        private readonly AuditService $audit,
    ) {}

    public function index(): JsonResponse
    {
        $payload = $this->report->buildPayload();

        return ApiResponse::data([
            'items' => ProjectStatusItem::with('creator:id,name')
                ->forReport()
                ->get()
                ->map(fn (ProjectStatusItem $item): array => $this->transform($item))
                ->all(),
            'counts' => $payload['counts'],
            'recipients' => $this->report->recipients(),
            'last_sent_at' => $this->report->lastSentAt(),
            'schedule' => [
                'frequency' => (string) config('project_status.schedule'),
                'send_hour' => (int) config('project_status.send_hour'),
                'send_weekday' => (int) config('project_status.send_weekday'),
            ],
        ]);
    }

    public function storeItem(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'detail' => ['nullable', 'string', 'max:4000'],
            'status' => ['required', Rule::in(self::statuses())],
            'area' => ['nullable', 'string', 'max:80'],
        ]);

        $item = ProjectStatusItem::create([
            ...$data,
            'detail' => $data['detail'] ?? null,
            'area' => $data['area'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        $this->audit->record(
            'admin.project_status_item_created',
            'project_status_item',
            (string) $item->id,
            ['status' => $item->status, 'area' => $item->area],
            'Project status item added.',
        );

        return ApiResponse::data($this->transform($item->load('creator:id,name')), [], 201);
    }

    public function updateItem(Request $request, ProjectStatusItem $item): JsonResponse
    {
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:200'],
            'detail' => ['sometimes', 'nullable', 'string', 'max:4000'],
            'status' => ['sometimes', Rule::in(self::statuses())],
            'area' => ['sometimes', 'nullable', 'string', 'max:80'],
        ]);

        $previous = ['status' => $item->status, 'area' => $item->area];

        $item->fill($data)->save();

        $this->audit->record(
            'admin.project_status_item_updated',
            'project_status_item',
            (string) $item->id,
            ['from' => $previous, 'to' => ['status' => $item->status, 'area' => $item->area]],
            'Project status item updated.',
        );

        return ApiResponse::data($this->transform($item->fresh('creator:id,name')));
    }

    public function destroyItem(ProjectStatusItem $item): JsonResponse
    {
        $this->audit->record(
            'admin.project_status_item_deleted',
            'project_status_item',
            (string) $item->id,
            ['status' => $item->status],
            'Project status item removed.',
        );

        $item->delete();

        return ApiResponse::message('Status item removed.');
    }

    public function updateRecipients(Request $request): JsonResponse
    {
        $data = $request->validate([
            'recipients' => ['required', 'array', 'max:25'],
            'recipients.*' => ['email', 'max:255'],
        ]);

        $recipients = $this->report->updateRecipients($data['recipients']);

        $this->audit->record(
            'admin.project_status_recipients_updated',
            'project_status_report',
            null,
            ['recipient_count' => count($recipients)],
            'Project status recipients updated.',
        );

        return ApiResponse::data(['recipients' => $recipients]);
    }

    public function sendReport(): JsonResponse
    {
        $recipients = $this->report->queue();

        if ($recipients === []) {
            throw DomainException::unprocessable(
                'Add at least one recipient before sending a report.',
                'NO_RECIPIENTS',
            );
        }

        $this->audit->record(
            'admin.project_status_report_sent',
            'project_status_report',
            null,
            ['recipient_count' => count($recipients)],
            'Project status report queued by administrator.',
        );

        return ApiResponse::message(
            sprintf('Project status report queued for %d recipient(s).', count($recipients)),
            ['recipient_count' => count($recipients)],
        );
    }

    /**
     * @return list<string>
     */
    private static function statuses(): array
    {
        return [ProjectStatusItem::STATUS_DONE, ProjectStatusItem::STATUS_IN_PROGRESS];
    }

    /**
     * @return array<string, mixed>
     */
    private function transform(ProjectStatusItem $item): array
    {
        return [
            'id' => $item->id,
            'title' => $item->title,
            'detail' => $item->detail,
            'status' => $item->status,
            'area' => $item->area,
            'created_by' => $item->creator?->name,
            'updated_at' => $item->updated_at?->toIso8601String(),
        ];
    }
}
