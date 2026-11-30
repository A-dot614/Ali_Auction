import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Textarea } from '../../components/ui/Field';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import {
  FilterChips,
  PageHeader,
  Pagination,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';
import type { AdminVerification, VerificationReviewStatus } from '../../types/api';

const reviewOptions: { value: VerificationReviewStatus; label: string }[] = [
  { value: 'approved', label: 'Approve seller' },
  { value: 'rejected', label: 'Reject verification' },
  { value: 'resubmission_required', label: 'Request resubmission' },
];

function initials(value: string | null | undefined): string {
  if (!value) {
    return '—';
  }

  return value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function fileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminVerificationsPage() {
  usePageMeta({
    title: 'Seller verifications',
    description: 'Review seller profile verification status and private documents.',
    path: '/admin/seller-verifications',
  });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<AdminVerification | null>(null);
  const [decision, setDecision] = useState<VerificationReviewStatus>('approved');
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const verifications = useQuery({
    queryKey: ['admin', 'verifications', page],
    queryFn: () => adminApi.sellerVerifications({ page, per_page: 20 }),
  });

  const documents = useQuery({
    queryKey: ['admin', 'verifications', selected?.id, 'documents'],
    queryFn: () => adminApi.verificationDocuments(selected!.id),
    enabled: selected !== null,
  });

  const review = useMutation({
    mutationFn: () =>
      adminApi.reviewVerification(selected!.id, { status: decision, reason: reason.trim() }),
    onSuccess: async (result) => {
      toast.success(`Seller #${result.id} verification set to ${result.verification_status.replaceAll('_', ' ')}.`);
      setConfirmOpen(false);
      setReason('');
      setSelected(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] }),
      ]);
    },
    onError: (error: unknown) => {
      setConfirmOpen(false);
      toast.error(isApiClientError(error) ? error.message : 'Could not save this review.');
    },
  });

  const download = async (documentId: number, filename: string) => {
    setDownloadingId(documentId);

    try {
      const blob = await adminApi.downloadVerificationDocument(documentId);
      const url = URL.createObjectURL(blob);
      const anchor = window.document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(isApiClientError(error) ? error.message : 'Could not download this document.');
    } finally {
      setDownloadingId(null);
    }
  };

  const rows = verifications.data?.data ?? [];
  const counts = {
    pending: rows.filter((row) => ['pending_review', 'submitted', 'not_submitted'].includes(row.verification_status)).length,
    verified: rows.filter((row) => row.verification_status === 'verified' || row.verification_status === 'approved').length,
    rejected: rows.filter((row) => ['rejected', 'resubmission_required'].includes(row.verification_status)).length,
  };
  const filtered = filter
    ? rows.filter((row) => {
        if (filter === 'pending') {
          return ['pending_review', 'submitted', 'not_submitted'].includes(row.verification_status);
        }
        if (filter === 'verified') {
          return ['verified', 'approved'].includes(row.verification_status);
        }

        return ['rejected', 'resubmission_required'].includes(row.verification_status);
      })
    : rows;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Trust & safety"
        title="Seller verifications"
        description="Review private identity and business documents, then record a decision against the seller profile."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Awaiting review" value={counts.pending} icon="clock" tone={counts.pending ? 'brass' : 'ink'} />
        <StatCard compact label="Verified (page)" value={counts.verified} icon="verification" />
        <StatCard compact label="Needs attention" value={counts.rejected} icon="alert" tone={counts.rejected ? 'danger' : 'ink'} />
      </div>

      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[
          { value: '', label: 'All', count: rows.length },
          { value: 'pending', label: 'Awaiting', count: counts.pending },
          { value: 'verified', label: 'Verified', count: counts.verified },
          { value: 'rejected', label: 'Rejected', count: counts.rejected },
        ]}
      />

      {verifications.isPending && <CardSkeleton rows={4} />}
      {verifications.isError && (
        <RequestError
          error={verifications.error}
          message="Could not load seller verifications."
          onRetry={() => void verifications.refetch()}
        />
      )}
      {verifications.isSuccess && filtered.length === 0 && (
        <EmptyState title="No seller profiles in this view">
          Try another verification status.
        </EmptyState>
      )}
      {verifications.isSuccess && filtered.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Seller</th>
                  <th className={tableClasses.th}>Store</th>
                  <th className={tableClasses.th}>Verification</th>
                  <th className={tableClasses.th}>Account</th>
                  <th className={tableClasses.th}>Submitted</th>
                  <th className={`${tableClasses.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {filtered.map((item) => (
                  <tr key={item.id} className="transition hover:bg-cream-50/60">
                    <td className={tableClasses.td}>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brass-100 text-[11px] font-bold text-brass-700">
                          {initials(item.user?.name ?? item.store_name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-900">
                            {item.user?.name ?? item.user_name ?? `User #${item.id}`}
                          </p>
                          <p className="truncate text-xs text-ink-700/50">{item.user?.email ?? '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`${tableClasses.td} text-ink-700/70`}>{item.store_name ?? '—'}</td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={item.verification_status ?? 'not_submitted'} />
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={item.status} />
                    </td>
                    <td className={`${tableClasses.td} whitespace-nowrap text-xs text-ink-700/50`}>
                      {item.created_at ? new Date(item.created_at).toLocaleDateString('en-CA') : '—'}
                    </td>
                    <td className={`${tableClasses.td} text-right`}>
                      <Button
                        variant="secondary"
                        className="min-h-9 px-3 text-xs"
                        onClick={() => {
                          setSelected(item);
                          setDecision('approved');
                          setReason('');
                        }}
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={verifications.data.meta.pagination?.last_page ?? 1}
            total={verifications.data.meta.pagination?.total}
            onChange={setPage}
          />
        </SectionCard>
      )}
      {verifications.isSuccess && filtered.length === 0 && (
        <Pagination
          page={page}
          lastPage={verifications.data.meta.pagination?.last_page ?? 1}
          total={verifications.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}

      {selected && (
        <SectionCard
          title={`Review ${selected.store_name ?? selected.user?.name ?? `seller #${selected.id}`}`}
          description="Download and inspect the private documents before recording a decision."
          action={
            <Button variant="ghost" onClick={() => setSelected(null)}>
              Close
            </Button>
          }
        >
          <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h3 className="text-sm font-semibold text-ink-900">Verification documents</h3>
              {documents.isPending && (
                <div className="mt-3">
                  <CardSkeleton rows={2} />
                </div>
              )}
              {documents.isError && (
                <div className="mt-3">
                  <RequestError
                    error={documents.error}
                    message="Could not load documents."
                    onRetry={() => void documents.refetch()}
                  />
                </div>
              )}
              {documents.isSuccess && documents.data.length === 0 && (
                <p className="mt-3 rounded-xl border border-dashed border-cream-300 bg-cream-50/60 p-4 text-sm text-ink-700/50">
                  No documents uploaded for this seller.
                </p>
              )}
              {documents.isSuccess && documents.data.length > 0 && (
                <ul className="mt-3 flex flex-col gap-2">
                  {documents.data.map((document) => (
                    <li
                      key={document.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cream-200 bg-cream-50/50 p-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink-900">
                          {document.original_filename}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-700/50">
                          {document.document_type.replaceAll('_', ' ')} · {fileSize(document.size_bytes)} ·{' '}
                          {document.submitted_at
                            ? new Date(document.submitted_at).toLocaleDateString('en-CA')
                            : 'Not submitted'}
                        </p>
                        {document.rejection_reason && (
                          <p className="mt-1 text-[11px] text-red-700">{document.rejection_reason}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={document.status} />
                        <Button
                          variant="secondary"
                          className="min-h-9 px-3 text-xs"
                          isLoading={downloadingId === document.id}
                          onClick={() => void download(document.id, document.original_filename)}
                        >
                          Download
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                setConfirmOpen(true);
              }}
              className="flex flex-col gap-3 rounded-xl border border-cream-200 bg-cream-50/40 p-4"
            >
              <h3 className="text-sm font-semibold text-ink-900">Record a decision</h3>
              <Field label="Decision" name="verification_decision">
                <select
                  id="verification_decision"
                  name="verification_decision"
                  value={decision}
                  onChange={(event) => setDecision(event.target.value as VerificationReviewStatus)}
                  className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
                >
                  {reviewOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Reviewer reason" name="verification_reason" hint="Stored in the audit log.">
                <Textarea
                  id="verification_reason"
                  name="verification_reason"
                  required
                  maxLength={1000}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </Field>
              <div>
                <Button type="submit" disabled={!reason.trim()} isLoading={review.isPending}>
                  Submit decision
                </Button>
              </div>
            </form>
          </div>
        </SectionCard>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={`Record ${decision.replaceAll('_', ' ')} for ${selected?.store_name ?? 'seller'}`}
        description="This updates the seller profile and every pending document, and is recorded in the audit log."
        confirmLabel="Save decision"
        tone={decision === 'approved' ? 'primary' : 'danger'}
        isLoading={review.isPending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => review.mutate()}
      >
        <p className="whitespace-pre-wrap rounded-lg bg-cream-100 p-3 text-sm text-ink-800">
          {reason}
        </p>
      </ConfirmDialog>
    </div>
  );
}
