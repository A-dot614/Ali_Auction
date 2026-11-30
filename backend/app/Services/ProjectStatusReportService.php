<?php

namespace App\Services;

use App\Jobs\SendProjectStatusReport;
use App\Models\PlatformSetting;
use App\Models\ProjectStatusItem;
use Illuminate\Support\Facades\Mail;

/**
 * Builds and sends the project status report: a digest of what is finished
 * and what is still underway, emailed from the project office to stakeholders.
 */
class ProjectStatusReportService
{
    private const RECIPIENTS_KEY = 'project_status.recipients';

    private const LAST_SENT_KEY = 'project_status.last_sent_at';

    /**
     * Stakeholder addresses the report goes to.
     *
     * @return list<string>
     */
    public function recipients(): array
    {
        $stored = PlatformSetting::get(self::RECIPIENTS_KEY);

        if (! is_array($stored)) {
            $stored = config('project_status.recipients', []);
        }

        return $this->normalize(is_array($stored) ? $stored : []);
    }

    /**
     * Replace the stakeholder list with a validated, de-duplicated set.
     *
     * @param  list<string>  $recipients
     * @return list<string>
     */
    public function updateRecipients(array $recipients): array
    {
        $normalized = $this->normalize($recipients);

        PlatformSetting::put(self::RECIPIENTS_KEY, $normalized);

        return $normalized;
    }

    public function lastSentAt(): ?string
    {
        $value = PlatformSetting::get(self::LAST_SENT_KEY);

        return is_string($value) && $value !== '' ? $value : null;
    }

    public function recordSent(): void
    {
        PlatformSetting::put(self::LAST_SENT_KEY, now()->toIso8601String());
    }

    /**
     * @return array{
     *     generated_at: string,
     *     done: list<array{title: string, detail: string|null, area: string|null, updated_at: string|null}>,
     *     in_progress: list<array{title: string, detail: string|null, area: string|null, updated_at: string|null}>,
     *     counts: array{done: int, in_progress: int, total: int}
     * }
     */
    public function buildPayload(): array
    {
        $done = [];
        $inProgress = [];

        foreach (ProjectStatusItem::query()->forReport()->get() as $item) {
            $row = [
                'title' => $item->title,
                'detail' => $item->detail,
                'area' => $item->area,
                'updated_at' => $item->updated_at?->toDateTimeString(),
            ];

            if ($item->status === ProjectStatusItem::STATUS_DONE) {
                $done[] = $row;
            } else {
                $inProgress[] = $row;
            }
        }

        return [
            'generated_at' => now()->toDateTimeString(),
            'done' => $done,
            'in_progress' => $inProgress,
            'counts' => [
                'done' => count($done),
                'in_progress' => count($inProgress),
                'total' => count($done) + count($inProgress),
            ],
        ];
    }

    /**
     * Queue a report for the given addresses, or the configured list when null.
     *
     * @param  list<string>|null  $recipients
     * @return list<string> the addresses the report was queued for
     */
    public function queue(?array $recipients = null): array
    {
        $targets = $this->normalize($recipients ?? $this->recipients());

        if ($targets !== []) {
            SendProjectStatusReport::dispatch($targets);
        }

        return $targets;
    }

    /**
     * Render and hand the report to the mailer.
     *
     * @param  list<string>  $recipients
     */
    public function deliver(array $recipients): void
    {
        $payload = $this->buildPayload();

        Mail::html($this->renderHtml($payload), function ($message) use ($recipients, $payload): void {
            $message->to($recipients)
                ->subject($this->subject($payload));
        });

        $this->recordSent();
    }

    /**
     * @param  array{counts: array{done: int, in_progress: int, total: int}, generated_at: string}  $payload
     */
    public function subject(array $payload): string
    {
        return sprintf(
            '%s project status — %d done, %d in progress',
            config('app.name'),
            $payload['counts']['done'],
            $payload['counts']['in_progress'],
        );
    }

    /**
     * @param  array{
     *     generated_at: string,
     *     done: list<array{title: string, detail: string|null, area: string|null, updated_at: string|null}>,
     *     in_progress: list<array{title: string, detail: string|null, area: string|null, updated_at: string|null}>,
     *     counts: array{done: int, in_progress: int, total: int}
     * }  $payload
     */
    public function renderHtml(array $payload): string
    {
        $rows = function (array $items, string $marker, string $colour): string {
            if ($items === []) {
                return '<p style="margin:0 0 4px;color:#6b7280;font-size:13px;">Nothing recorded yet.</p>';
            }

            return implode('', array_map(function (array $item) use ($marker, $colour): string {
                $badge = '';

                if ($item['area'] !== null && $item['area'] !== '') {
                    $badge = sprintf(
                        '<br><span style="display:inline-block;margin-top:5px;padding:1px 7px;border-radius:999px;background:#f3f0e7;color:#4b5563;font-size:11px;text-transform:uppercase;letter-spacing:.06em;">%s</span>',
                        e($item['area']),
                    );
                }

                $detail = '';

                if ($item['detail'] !== null && $item['detail'] !== '') {
                    $detail = '<p style="margin:5px 0 0;color:#4b5563;font-size:13px;line-height:1.5;">'.e($item['detail']).'</p>';
                }

                return sprintf(
                    '<li style="margin:0 0 13px;padding-left:4px;"><span style="color:%s;font-weight:700;">%s</span> <span style="color:#111827;font-weight:600;">%s</span>%s%s</li>',
                    $colour,
                    $marker,
                    e($item['title']),
                    $badge,
                    $detail,
                );
            }, $items));
        };

        $doneList = $rows($payload['done'], '✓', '#0f7b4f');
        $progressList = $rows($payload['in_progress'], '◐', '#b45309');
        $generated = e($payload['generated_at']);
        $heading = e($this->heading());
        $doneCount = (int) $payload['counts']['done'];
        $progressCount = (int) $payload['counts']['in_progress'];
        $totalCount = (int) $payload['counts']['total'];

        return <<<HTML
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f6f4ee;font-family:Georgia,'Times New Roman',serif;color:#111827;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4ee;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:600px;max-width:100%;background:#ffffff;border:1px solid #e7e2d5;border-radius:16px;overflow:hidden;">
        <tr><td style="background:#14261d;padding:24px 28px;">
          <p style="margin:0;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#c9a227;">Project status report</p>
          <h1 style="margin:8px 0 0;font-size:26px;line-height:1.25;color:#f7f4ec;font-weight:600;">{$heading}</h1>
        </td></tr>
        <tr><td style="padding:24px 28px 8px;">
          <p style="margin:0 0 4px;font-size:13px;color:#6b7280;">{$doneCount} completed · {$progressCount} in progress · {$totalCount} total</p>
          <p style="margin:0;font-size:12px;color:#9ca3af;">Generated {$generated}</p>
        </td></tr>
        <tr><td style="padding:16px 28px 4px;">
          <h2 style="margin:0 0 10px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#14261d;font-weight:600;">Done</h2>
          <ul style="margin:0;padding:0 0 0 18px;">{$doneList}</ul>
        </td></tr>
        <tr><td style="padding:16px 28px 24px;">
          <h2 style="margin:0 0 10px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#14261d;font-weight:600;">In progress</h2>
          <ul style="margin:0;padding:0 0 0 18px;">{$progressList}</ul>
        </td></tr>
        <tr><td style="background:#f9f7f1;border-top:1px solid #e7e2d5;padding:16px 28px;">
          <p style="margin:0;font-size:12px;color:#6b7280;">Sent from the AliAuction.ca project office. Reply to your project contact with corrections or additions.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
HTML;
    }

    /**
     * @param  array{
     *     generated_at: string,
     *     done: list<array{title: string, detail: string|null, area: string|null, updated_at: string|null}>,
     *     in_progress: list<array{title: string, detail: string|null, area: string|null, updated_at: string|null}>,
     *     counts: array{done: int, in_progress: int, total: int}
     * }  $payload
     */
    public function renderText(array $payload): string
    {
        $section = function (string $heading, array $items): string {
            $lines = [$heading, str_repeat('-', mb_strlen($heading))];

            if ($items === []) {
                $lines[] = 'Nothing recorded yet.';
            }

            foreach ($items as $item) {
                $prefix = $item['area'] !== null && $item['area'] !== '' ? '['.$item['area'].'] ' : '';
                $lines[] = '- '.$prefix.$item['title'];

                if ($item['detail'] !== null && $item['detail'] !== '') {
                    $lines[] = '  '.$item['detail'];
                }
            }

            return implode("\n", $lines);
        };

        return implode("\n\n", [
            $this->heading(),
            sprintf(
                '%d completed · %d in progress · %d total',
                $payload['counts']['done'],
                $payload['counts']['in_progress'],
                $payload['counts']['total'],
            ),
            'Generated '.$payload['generated_at'],
            $section('DONE', $payload['done']),
            $section('IN PROGRESS', $payload['in_progress']),
        ])."\n";
    }

    private function heading(): string
    {
        return config('app.name').' project status';
    }

    /**
     * @param  array<mixed>  $recipients
     * @return list<string>
     */
    private function normalize(array $recipients): array
    {
        $normalized = [];

        foreach ($recipients as $address) {
            if (! is_string($address)) {
                continue;
            }

            $address = mb_strtolower(trim($address));

            if ($address !== '' && filter_var($address, FILTER_VALIDATE_EMAIL) !== false) {
                $normalized[$address] = $address;
            }
        }

        return array_values($normalized);
    }
}
