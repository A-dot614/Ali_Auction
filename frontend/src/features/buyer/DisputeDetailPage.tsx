import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Field, Textarea } from '../../components/ui/Field';
import { Button } from '../../components/ui/Button';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { ordersApi } from '../../services/api/endpoints';
import { useAuth } from '../auth/AuthContext';

export default function DisputeDetailPage() {
  const { disputeId = '' } = useParams();
  usePageMeta({ title: `Dispute #${disputeId}`, path: `/disputes/${disputeId}` });

  const queryClient = useQueryClient();
  const toast = useToast();
  const { user } = useAuth();
  const [message, setMessage] = useState('');

  const dispute = useQuery({
    queryKey: ['dispute', disputeId],
    queryFn: () => ordersApi.dispute(disputeId),
  });

  const send = useMutation({
    mutationFn: () => ordersApi.addDisputeMessage(disputeId, message.trim()),
    onSuccess: async () => {
      setMessage('');
      toast.success('Message added to the case.');
      await queryClient.invalidateQueries({ queryKey: ['dispute', disputeId] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to send your message.'),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) {
      return;
    }
    send.mutate();
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to="/buyer/orders" className="text-sm font-medium text-brand-700 hover:underline">
        ← All orders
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
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-ink-900">Dispute #{dispute.data.id}</h1>
                <p className="mt-1 text-sm text-ink-700/55">
                  Order #{dispute.data.order_id} · Opened{' '}
                  {new Date(dispute.data.created_at).toLocaleString('en-CA')}
                </p>
              </div>
              <StatusBadge status={dispute.data.status} />
            </div>
            <p className="mt-4 text-xs font-medium uppercase tracking-wide text-ink-700/55">
              {dispute.data.reason_code.replaceAll('_', ' ')}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink-800">
              {dispute.data.description}
            </p>
            {dispute.data.resolution && (
              <div className="mt-4 rounded-lg bg-cream-100 p-4">
                <p className="text-xs font-semibold uppercase text-ink-700/55">Resolution</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-ink-800">
                  {dispute.data.resolution}
                </p>
              </div>
            )}
            <Link
              to={`/buyer/orders/${dispute.data.order_id}`}
              className="mt-4 inline-block text-sm font-medium text-brand-700 hover:underline"
            >
              View order
            </Link>
          </div>

          <section className="surface p-6">
            <h2 className="text-lg font-bold text-ink-900">Conversation</h2>
            {!dispute.data.messages || dispute.data.messages.length === 0 ? (
              <div className="mt-3">
                <EmptyState title="No messages yet">Send the first message to support.</EmptyState>
              </div>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {dispute.data.messages.map((entry) => (
                  <li key={entry.id} className="rounded-lg bg-cream-100 p-3">
                    <p className="text-xs text-ink-700/55">
                      {entry.user_id === user?.id ? 'You' : `User #${entry.user_id}`} ·{' '}
                      {new Date(entry.created_at).toLocaleString('en-CA')}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-ink-800">{entry.body}</p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
              <Field label="New message" name="message">
                <Textarea
                  id="message"
                  name="message"
                  required
                  maxLength={3000}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </Field>
              <div>
                <Button type="submit" isLoading={send.isPending}>
                  Send message
                </Button>
              </div>
            </form>
          </section>
        </>
      )}
    </div>
  );
}
