import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Textarea } from '../../components/ui/Field';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { adminApi, ordersApi } from '../../services/api/endpoints';

export default function AdminDisputeDetailPage() {
  const { disputeId = '' } = useParams();
  usePageMeta({ title: `Dispute case #${disputeId}`, path: `/admin/disputes/${disputeId}` });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [resolution, setResolution] = useState('');
  const [status, setStatus] = useState<'resolved' | 'rejected'>('resolved');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const dispute = useQuery({
    queryKey: ['dispute', disputeId],
    queryFn: () => ordersApi.dispute(disputeId),
  });

  const resolve = useMutation({
    mutationFn: () => adminApi.resolveDispute(disputeId, { resolution: resolution.trim(), status }),
    onSuccess: async (result) => {
      toast.success(`Case #${result.id} marked ${result.status}.`);
      setConfirmOpen(false);
      setResolution('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dispute', disputeId] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'disputes'] }),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not resolve this case.'),
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to="/admin/disputes" className="text-sm font-medium text-brand-700 hover:underline">
        ← All disputes
      </Link>

      {dispute.isPending && <CardSkeleton rows={4} />}
      {dispute.isError && (
        <RequestError
          error={dispute.error}
          message="Could not load this dispute."
          onRetry={() => void dispute.refetch()}
        />
      )}
      {dispute.isSuccess && (
        <>
          <div className="surface p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-ink-900">Case #{dispute.data.id}</h1>
                <p className="mt-1 text-sm text-ink-700/55">
                  Order #{dispute.data.order_id} · {dispute.data.reason_code.replaceAll('_', ' ')}
                </p>
              </div>
              <StatusBadge status={dispute.data.status} />
            </div>
            <p className="mt-4 whitespace-pre-wrap text-sm text-ink-800">
              {dispute.data.description}
            </p>
            {dispute.data.resolution && (
              <div className="mt-4 rounded-lg bg-cream-100 p-4">
                <p className="text-xs font-semibold uppercase text-ink-700/55">Resolution on file</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink-800">
                  {dispute.data.resolution}
                </p>
              </div>
            )}
          </div>

          <section className="surface p-6">
            <h2 className="text-lg font-bold text-ink-900">Messages</h2>
            {!dispute.data.messages || dispute.data.messages.length === 0 ? (
              <div className="mt-3">
                <EmptyState title="No messages">The parties have not added messages yet.</EmptyState>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {dispute.data.messages.map((entry) => (
                  <li key={entry.id} className="rounded-lg bg-cream-100 p-3">
                    <p className="text-xs text-ink-700/55">
                      User #{entry.user_id} · {new Date(entry.created_at).toLocaleString('en-CA')}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-ink-800">{entry.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="surface p-6">
            <h2 className="text-lg font-bold text-ink-900">Resolve case</h2>
            <div className="mt-4 flex flex-col gap-3">
              <Field label="Outcome" name="resolution_status">
                <select
                  id="resolution_status"
                  name="resolution_status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as 'resolved' | 'rejected')}
                  className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
                >
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </Field>
              <Field label="Resolution notes" name="resolution_notes">
                <Textarea
                  id="resolution_notes"
                  name="resolution_notes"
                  required
                  maxLength={3000}
                  value={resolution}
                  onChange={(event) => setResolution(event.target.value)}
                />
              </Field>
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!resolution.trim()}
                  onClick={() => setConfirmOpen(true)}
                >
                  Review resolution
                </Button>
              </div>
            </div>
          </section>
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title={`${status === 'resolved' ? 'Resolve' : 'Reject'} case #${disputeId}`}
        description="The resolution notes are stored in the audit log and visible to the case parties."
        confirmLabel="Submit resolution"
        isLoading={resolve.isPending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => resolve.mutate()}
      >
        <p className="whitespace-pre-wrap rounded-lg bg-cream-100 p-3 text-sm text-ink-800">
          {resolution}
        </p>
      </ConfirmDialog>
    </div>
  );
}
