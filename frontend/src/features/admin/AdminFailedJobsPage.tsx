import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { EmptyState, RequestError } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { PageHeader, Pagination, SectionCard, StatCard } from '../../components/dashboard/DashboardUI';
import { adminApi } from '../../services/api/endpoints';
import { redactException } from '../../utils/redact';

export default function AdminFailedJobsPage() {
  usePageMeta({
    title: 'Failed jobs',
    description: 'Queue failures requiring operational attention (read-only).',
    path: '/admin/failed-jobs',
  });

  const [page, setPage] = useState(1);
  const jobs = useQuery({
    queryKey: ['admin', 'failed-jobs', page],
    queryFn: ({ signal }) => adminApi.failedJobs({ page, per_page: 20 }, signal),
  });

  const rows = jobs.data?.data ?? [];
  const queues = new Set(rows.map((job) => job.queue).filter(Boolean));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="System"
        title="Failed jobs"
        description="Read-only queue failure log. Payloads and stack paths are redacted before display."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Failures (page)" value={rows.length} icon="jobs" tone={rows.length ? 'danger' : 'brand'} />
        <StatCard compact label="Affected queues" value={queues.size} icon="orders" tone="ink" />
        <StatCard compact label="Retention" value="Read only" icon="audit" tone="brass" />
      </div>

      {jobs.isPending && <CardSkeleton rows={4} />}
      {jobs.isError && (
        <RequestError
          error={jobs.error}
          message="Could not load failed jobs."
          onRetry={() => void jobs.refetch()}
        />
      )}
      {jobs.isSuccess && rows.length === 0 && (
        <EmptyState title="No failed jobs">The queue is clear.</EmptyState>
      )}
      {jobs.isSuccess && rows.length > 0 && (
        <SectionCard padded={false}>
          <ul className="divide-y divide-cream-200/70">
            {rows.map((job) => (
              <li key={job.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink-900">Job #{job.id}</p>
                    {job.queue && (
                      <span className="rounded-md bg-cream-100 px-2 py-0.5 text-[11px] font-semibold text-ink-700/60">
                        {job.queue}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-700/50">
                    {job.failed_at ?? job.created_at
                      ? new Date(job.failed_at ?? job.created_at!).toLocaleString('en-CA')
                      : ''}
                  </p>
                </div>
                {job.exception && (
                  <p className="mt-2 break-words rounded-lg bg-cream-50 p-3 text-xs leading-5 text-ink-700/65">
                    Exception details are hidden. Summary: {redactException(job.exception)}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            lastPage={jobs.data.meta.pagination?.last_page ?? 1}
            total={jobs.data.meta.pagination?.total}
            onChange={setPage}
          />
        </SectionCard>
      )}
      {jobs.isSuccess && rows.length === 0 && (
        <Pagination
          page={page}
          lastPage={jobs.data.meta.pagination?.last_page ?? 1}
          total={jobs.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}
    </div>
  );
}
