import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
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
import { formatMinor } from '../../utils/format';

const filters = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Live' },
  { value: 'pending_review', label: 'Pending' },
  { value: 'closed_sold', label: 'Sold' },
  { value: 'closed_unsold', label: 'Unsold' },
  { value: 'cancelled', label: 'Cancelled' },
];

function countdown(endsAt: string): string {
  const diff = new Date(endsAt).getTime() - Date.now();

  if (diff <= 0) {
    return 'Ended';
  }

  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }

  const minutes = Math.floor((diff % 3_600_000) / 60_000);

  return `${hours}h ${minutes}m`;
}

export default function AdminAuctionsPage() {
  usePageMeta({ title: 'Auctions', description: 'All marketplace auctions.', path: '/admin/auctions' });

  const [searchParams, setSearchParams] = useSearchParams();
  const auctionStatus = searchParams.get('status') ?? '';
  const listingStatus = searchParams.get('listing_status') ?? '';
  const activeFilter = listingStatus === 'pending_review' ? 'pending_review' : auctionStatus;
  const page = Number(searchParams.get('page') ?? '1');
  const queryClient = useQueryClient();
  const toast = useToast();
  const [target, setTarget] = useState<{ listingId: number; action: string } | null>(null);
  const [reason, setReason] = useState('');

  const auctions = useQuery({
    queryKey: ['admin', 'auctions', auctionStatus, listingStatus, page],
    queryFn: () =>
      adminApi.auctions({
        status: auctionStatus,
        listing_status: listingStatus,
        page,
        per_page: 20,
      }),
  });

  const moderate = useMutation({
    mutationFn: ({ listingId, action, reason: operatorReason }: { listingId: number; action: string; reason: string }) =>
      adminApi.moderate(listingId, action, operatorReason),
    onSuccess: async (_listing, variables) => {
      toast.success(`Listing #${variables.listingId} ${variables.action}ed.`);
      setTarget(null);
      setReason('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'auctions'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] }),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not moderate this listing.'),
  });

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const setFilter = (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete('status');
    next.delete('listing_status');
    next.delete('page');

    if (value === 'pending_review') {
      next.set('listing_status', value);
    } else if (value) {
      next.set('status', value);
    }

    setSearchParams(next);
  };

  const rows = auctions.data?.data ?? [];
  const live = rows.filter((auction) => ['active', 'extended'].includes(auction.status)).length;
  const pending = rows.filter((auction) => auction.listing?.status === 'pending_review').length;
  const sold = rows.filter((auction) => auction.status === 'closed_sold').length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Commerce"
        title="Auctions"
        description="Live lots, closing schedules and the moderation queue for new submissions."
        actions={
          <Link
            to="/admin?focus=queue"
            className="inline-flex min-h-10 items-center rounded-xl border border-cream-300 bg-white px-4 text-sm font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800"
          >
            Moderation queue
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Live on this page" value={live} icon="auctions" />
        <StatCard compact label="Pending review" value={pending} icon="clock" tone={pending ? 'brass' : 'ink'} />
        <StatCard compact label="Sold on this page" value={sold} icon="check" tone="brass" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips value={activeFilter} onChange={setFilter} options={filters} />
        <p className="text-xs text-ink-700/45">{auctions.data?.meta.pagination?.total ?? 0} auctions</p>
      </div>

      {auctions.isPending && <CardSkeleton rows={4} />}
      {auctions.isError && (
        <RequestError
          error={auctions.error}
          message="Could not load auctions."
          onRetry={() => void auctions.refetch()}
        />
      )}
      {auctions.isSuccess && rows.length === 0 && (
        <EmptyState title="No auctions found">Try a different status filter.</EmptyState>
      )}
      {auctions.isSuccess && rows.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Auction</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>Bids</th>
                  <th className={tableClasses.th}>Current</th>
                  <th className={tableClasses.th}>Ends</th>
                  <th className={`${tableClasses.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {rows.map((auction) => {
                  const isPending =
                    auction.status === 'pending_review' || auction.listing?.status === 'pending_review';

                  return (
                    <tr key={auction.id} className="transition hover:bg-cream-50/60">
                      <td className={tableClasses.td}>
                        {auction.listing ? (
                          <Link
                            to={`/listings/${auction.listing.slug}`}
                            className="font-semibold text-ink-900 hover:text-brand-700"
                          >
                            {auction.listing.title}
                          </Link>
                        ) : (
                          <span className="font-semibold text-ink-900">Auction #{auction.id}</span>
                        )}
                        <p className="mt-0.5 text-[11px] text-ink-700/40">
                          {auction.listing?.seller?.store_name ?? 'Unknown seller'}
                        </p>
                      </td>
                      <td className={tableClasses.td}>
                        <StatusBadge status={auction.status} />
                      </td>
                      <td className={`${tableClasses.td} font-semibold text-ink-800`}>
                        {auction.bid_count ?? 0}
                      </td>
                      <td className={`${tableClasses.td} price font-semibold`}>
                        {formatMinor(auction.current_price_minor, auction.currency)}
                        {auction.has_reserve && (
                          <p className="text-[10px] font-normal text-ink-700/40">
                            {auction.reserve_met ? 'Reserve met' : 'Reserve not met'}
                          </p>
                        )}
                      </td>
                      <td className={tableClasses.td}>
                        <p className="text-xs font-medium text-ink-800">
                          {new Date(auction.ends_at).toLocaleDateString('en-CA')}
                        </p>
                        <p className="text-[10px] text-ink-700/40">{countdown(auction.ends_at)}</p>
                      </td>
                      <td className={`${tableClasses.td} text-right`}>
                        {isPending && auction.listing ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="secondary"
                              className="min-h-9 px-3 text-xs"
                              onClick={() => {
                                setReason('');
                                setTarget({ listingId: auction.listing!.id, action: 'reject' });
                              }}
                            >
                              Reject
                            </Button>
                            <Button
                              className="min-h-9 px-3 text-xs"
                              onClick={() => {
                                setReason('');
                                setTarget({ listingId: auction.listing!.id, action: 'approve' });
                              }}
                            >
                              Approve
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-ink-700/35">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={auctions.data.meta.pagination?.last_page ?? 1}
            total={auctions.data.meta.pagination?.total}
            onChange={(next) => setParam('page', String(next))}
          />
        </SectionCard>
      )}
      {auctions.isSuccess && rows.length === 0 && (
        <Pagination
          page={page}
          lastPage={auctions.data.meta.pagination?.last_page ?? 1}
          total={auctions.data.meta.pagination?.total}
          onChange={(next) => setParam('page', String(next))}
        />
      )}

      <ConfirmDialog
        open={target !== null}
        title={`${target?.action ?? ''} listing #${target?.listingId ?? ''}`}
        description="This decision is recorded in the audit log. Provide the reason for your decision."
        confirmLabel={target?.action === 'reject' ? 'Reject listing' : 'Approve listing'}
        tone={target?.action === 'reject' ? 'danger' : 'primary'}
        confirmDisabled={!reason.trim()}
        isLoading={moderate.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => {
          if (target) {
            moderate.mutate({ ...target, reason: reason.trim() });
          }
        }}
      >
        <Field label="Operator reason" name="auction_moderation_reason">
          <Textarea
            id="auction_moderation_reason"
            name="auction_moderation_reason"
            required
            maxLength={1000}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </Field>
      </ConfirmDialog>
    </div>
  );
}
