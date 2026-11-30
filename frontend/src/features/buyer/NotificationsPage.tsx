import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { PageHeader, SectionCard } from '../../components/dashboard/DashboardUI';
import { Button } from '../../components/ui/Button';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { notificationApi } from '../../services/api/endpoints';
import type { NotificationPreferences } from '../../types/api';

function preferenceLabel(key: string): string {
  return key
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function booleanPreferences(value: NotificationPreferences | undefined): Record<string, boolean> {
  if (!value) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).filter(([, enabled]) => typeof enabled === 'boolean'),
  ) as Record<string, boolean>;
}

export default function NotificationsPage() {
  usePageMeta({
    title: 'Notifications',
    description: 'Your AliAuction.ca notifications and notification preferences.',
    path: '/notifications',
  });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [draftOverride, setDraftOverride] = useState<Record<string, boolean> | null>(null);

  const notifications = useQuery({
    queryKey: ['notifications', page],
    queryFn: ({ signal }) => notificationApi.list(20, page, signal),
  });

  const preferences = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: notificationApi.preferences,
  });

  const draft =
    draftOverride ?? (preferences.data ? booleanPreferences(preferences.data) : {});

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      queryClient.invalidateQueries({ queryKey: ['buyer-dashboard'] }),
    ]);
  };

  const markOne = useMutation({
    mutationFn: (id: number) => notificationApi.markRead(id),
    onSuccess: async () => {
      toast.success('Notification marked as read.');
      await invalidate();
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to update this notification.'),
  });

  const markAll = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: async () => {
      toast.success('All notifications marked as read.');
      await invalidate();
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to update notifications.'),
  });

  const savePreferences = useMutation({
    mutationFn: () => notificationApi.updatePreferences(draft as Partial<NotificationPreferences>),
    onSuccess: async () => {
      setDraftOverride(null);
      toast.success('Notification preferences saved.');
      await queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
    },
    onError: (error: unknown) =>
      toast.error(
        isApiClientError(error) ? error.message : 'Unable to save notification preferences.',
      ),
  });

  const handlePreferencesSubmit = (event: FormEvent) => {
    event.preventDefault();
    savePreferences.mutate();
  };

  const unreadCount =
    notifications.data?.data.filter((notification) => notification.read_at === null).length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description={unreadCount > 0 ? `${unreadCount} unread updates waiting.` : 'You are all caught up.'}
        actions={
          <Button
            type="button"
            variant="secondary"
            disabled={unreadCount === 0}
            isLoading={markAll.isPending}
            onClick={() => markAll.mutate()}
          >
            Mark all as read
          </Button>
        }
      />

      {notifications.isPending && <CardSkeleton rows={3} />}
      {notifications.isError && (
        <RequestError
          error={notifications.error}
          message="Could not load your notifications."
          onRetry={() => void notifications.refetch()}
        />
      )}
      {notifications.isSuccess && notifications.data.data.length === 0 && (
        <EmptyState title="No notifications">Auction and order updates will appear here.</EmptyState>
      )}
      {notifications.isSuccess && notifications.data.data.length > 0 && (
        <SectionCard padded={false}>
          <ul className="divide-y divide-cream-200">
            {notifications.data.data.map((notification) => (
              <li
                key={notification.id}
                className={`flex flex-wrap items-start justify-between gap-3 px-5 py-4 transition ${
                  notification.read_at === null ? 'bg-brass-50/45' : 'hover:bg-cream-50/50'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-ink-900">{notification.title}</p>
                    {notification.read_at === null && <StatusBadge status="unread" />}
                  </div>
                  <p className="mt-1 text-sm text-ink-700/75">{notification.body}</p>
                  <p className="mt-1.5 text-xs text-ink-700/45">
                    {new Date(notification.created_at).toLocaleString('en-CA')}
                  </p>
                </div>
              {notification.read_at === null && (
                <Button
                  type="button"
                  variant="ghost"
                  isLoading={markOne.isPending && markOne.variables === notification.id}
                  onClick={() => markOne.mutate(notification.id)}
                >
                  Mark as read
                </Button>
                )}
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      {notifications.data?.meta.pagination && notifications.data.meta.pagination.last_page > 1 && (
        <div className="flex justify-center gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className="self-center text-sm text-ink-700/70">Page {page}</span>
          <Button
            type="button"
            variant="secondary"
            disabled={page >= notifications.data.meta.pagination.last_page}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      )}

      <section className="surface p-6">
        <h2 className="text-lg font-bold text-ink-900">Notification preferences</h2>
        {preferences.isPending && <CardSkeleton rows={2} />}
        {preferences.isError && (
          <div className="mt-3">
            <RequestError
              error={preferences.error}
              message="Could not load your notification preferences."
              onRetry={() => void preferences.refetch()}
            />
          </div>
        )}
        {preferences.isSuccess && Object.keys(draft).length === 0 && (
          <p className="mt-2 text-sm text-ink-700/55">
            No adjustable notification preferences are available for this account.
          </p>
        )}
        {Object.keys(draft).length > 0 && (
          <form onSubmit={handlePreferencesSubmit} className="mt-4 flex flex-col gap-3">
            {Object.entries(draft).map(([key, enabled]) => (
              <label key={key} className="flex items-center gap-2 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(event) =>
                    setDraftOverride({ ...draft, [key]: event.target.checked })
                  }
                  className="size-4 rounded border-slate-300"
                />
                {preferenceLabel(key)}
              </label>
            ))}
            <div>
              <Button type="submit" isLoading={savePreferences.isPending}>
                Save preferences
              </Button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
