import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Textarea } from '../../components/ui/Field';
import { EmptyState, ErrorMessage, RequestError, Spinner, StatusBadge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import {
  FilterChips,
  MiniBarChart,
  PageHeader,
  Pagination,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { DashboardIcons } from '../../components/dashboard/DashboardIcons';
import { isApiClientError } from '../../services/api/client';
import { adminApi, type AdminOverview } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';

const monthLabel = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  const date = new Date(year, (month ?? 1) - 1, 1);

  return date.toLocaleDateString('en-CA', { month: 'short' });
};

function lastSixMonths() {
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  });
}

function revenueSeries(overview: AdminOverview | undefined) {
  const months = lastSixMonths();
  const rows = overview?.orders_by_month ?? [];

  return months.map((month) => {
    const row = rows.find((entry) => entry.month === month);

    return {
      label: monthLabel(month),
      value: row?.revenue_minor ?? 0,
      secondary: row?.orders ?? 0,
    };
  });
}

export function AdminDashboardPage() {
  useDocumentTitle('Admin dashboard');
  const overview = useQuery({ queryKey: ['admin', 'overview'], queryFn: adminApi.overview });
  const listings = useQuery({
    queryKey: ['admin', 'listings', 'pending_review'],
    queryFn: () => adminApi.listings('pending_review'),
  });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [moderationTarget, setModerationTarget] = useState<{
    id: number;
    action: string;
  } | null>(null);
  const [reason, setReason] = useState('');

  const moderate = useMutation({
    mutationFn: ({ id, action, reason: operatorReason }: { id: number; action: string; reason: string }) =>
      adminApi.moderate(id, action, operatorReason),
    onSuccess: async (_listing, variables) => {
      toast.success(`Listing #${variables.id} ${variables.action}ed.`);
      setModerationTarget(null);
      setReason('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'listings'] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] }),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not moderate this listing.'),
  });

  const openModeration = (id: number, action: string) => {
    setReason('');
    setModerationTarget({ id, action });
  };

  const data = overview.data;
  const pending = data?.pending_listings ?? 0;
  const paidOrders = data?.paid_orders;
  const revenue = data?.revenue_minor ?? data?.gmv_minor ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Operations"
        title="Admin dashboard"
        description="A single view of marketplace health, revenue and the queues that need attention today."
        actions={
          <>
            <Link
              to="/admin#moderation-queue"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cream-300 bg-white px-4 text-sm font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800"
            >
              Review queue
              {pending > 0 && (
                <span className="rounded-full bg-brass-400 px-1.5 text-[11px] font-bold text-ink-900">
                  {pending}
                </span>
              )}
            </Link>
            <Link
              to="/admin/audit"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-cream-50 transition hover:bg-brand-800"
            >
              Audit log
              <DashboardIcons.arrow className="size-4" />
            </Link>
          </>
        }
      />

      {overview.isPending && <Spinner label="Loading overview" />}
      {overview.isError && <ErrorMessage message="Could not load admin overview." />}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              label="Paid revenue"
              value={formatMinor(revenue)}
              hint={`${formatMinor(data.revenue_30d_minor ?? 0)} in the last 30 days`}
              icon="payouts"
              tone="brass"
            />
            <StatCard
              label="Orders"
              value={data.orders}
              hint={paidOrders !== undefined ? `${paidOrders} paid` : 'All marketplace orders'}
              icon="orders"
              tone="brand"
              href="/admin/orders"
            />
            <StatCard
              label="Live auctions"
              value={data.live_auctions}
              hint={`${data.listings} listings on the platform`}
              icon="auctions"
              tone="ink"
              href="/admin/auctions"
            />
            <StatCard
              label="Pending review"
              value={pending}
              hint="Listings waiting for moderation"
              icon="clock"
              tone={pending > 0 ? 'danger' : 'brand'}
              href="/admin#moderation-queue"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              compact
              label="Users"
              value={data.users}
              hint={`${data.new_users_30d ?? 0} joined in 30 days`}
              icon="users"
              href="/admin/users"
            />
            <StatCard
              compact
              label="Sellers"
              value={data.sellers}
              hint={`${data.pending_verifications ?? 0} awaiting verification`}
              icon="store"
              href="/admin/seller-verifications"
            />
            <StatCard
              compact
              label="Open disputes"
              value={data.open_disputes}
              hint="Buyer and seller cases"
              icon="disputes"
              tone={data.open_disputes > 0 ? 'danger' : 'brand'}
              href="/admin/disputes"
            />
            <StatCard
              compact
              label="Failed jobs"
              value={data.failed_jobs ?? 0}
              hint="Queue failures to investigate"
              icon="jobs"
              tone={(data.failed_jobs ?? 0) > 0 ? 'danger' : 'ink'}
              href="/admin/failed-jobs"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
            <SectionCard
              title="Paid revenue"
              description="Last six months, including buyer fees."
              action={<span className="chip">CAD</span>}
            >
              <MiniBarChart data={revenueSeries(data)} formatValue={(value) => formatMinor(value)} />
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-cream-200/70 pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">30 days</p>
                  <p className="price mt-1 text-sm font-bold text-ink-900">
                    {formatMinor(data.revenue_30d_minor ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">Lifetime</p>
                  <p className="price mt-1 text-sm font-bold text-ink-900">{formatMinor(revenue)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">Paid orders</p>
                  <p className="price mt-1 text-sm font-bold text-ink-900">
                    {paidOrders ?? '—'}
                    <span className="ml-1 text-[11px] font-medium text-ink-700/40">/ {data.orders}</span>
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Operations queue" description="What needs a human next.">
              <ul className="flex flex-col divide-y divide-cream-200/70">
                {[
                  {
                    label: 'Listings to moderate',
                    value: pending,
                    to: '/admin#moderation-queue',
                    tone: pending > 0 ? 'text-brass-700' : 'text-ink-700/40',
                  },
                  {
                    label: 'Seller verifications',
                    value: data.pending_verifications ?? 0,
                    to: '/admin/seller-verifications',
                    tone: (data.pending_verifications ?? 0) > 0 ? 'text-brass-700' : 'text-ink-700/40',
                  },
                  {
                    label: 'Open disputes',
                    value: data.open_disputes,
                    to: '/admin/disputes',
                    tone: data.open_disputes > 0 ? 'text-red-700' : 'text-ink-700/40',
                  },
                  {
                    label: 'Failed queue jobs',
                    value: data.failed_jobs ?? 0,
                    to: '/admin/failed-jobs',
                    tone: (data.failed_jobs ?? 0) > 0 ? 'text-red-700' : 'text-ink-700/40',
                  },
                ].map((row) => (
                  <li key={row.label}>
                    <Link
                      to={row.to}
                      className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="text-sm text-ink-700/70 group-hover:text-brand-800">
                        {row.label}
                      </span>
                      <span className={`price text-lg font-bold ${row.tone}`}>{row.value}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-xl bg-cream-50 p-3.5">
                <p className="flex items-center gap-2 text-xs font-semibold text-ink-800">
                  <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  Platform status
                </p>
                <p className="mt-1 text-[11px] leading-5 text-ink-700/50">
                  Payments are running in demo mode. Payout release stays manual until approved.
                </p>
              </div>
            </SectionCard>
          </div>

          <SectionCard
            title="Recent orders"
            description="The latest activity across the marketplace."
            action={
              <Link to="/admin/orders" className="link-quiet">
                View all orders →
              </Link>
            }
            padded={false}
          >
            {!data.recent_orders || data.recent_orders.length === 0 ? (
              <div className="p-5">
                <EmptyState title="No orders yet">Orders appear here as auctions close.</EmptyState>
              </div>
            ) : (
              <div className={tableClasses.wrap}>
                <table className={tableClasses.table}>
                  <thead className={tableClasses.head}>
                    <tr>
                      <th className={tableClasses.th}>Order</th>
                      <th className={tableClasses.th}>Buyer</th>
                      <th className={tableClasses.th}>Seller</th>
                      <th className={tableClasses.th}>Status</th>
                      <th className={tableClasses.th}>Total</th>
                      <th className={tableClasses.th}>Created</th>
                    </tr>
                  </thead>
                  <tbody className={tableClasses.body}>
                    {data.recent_orders.map((order) => (
                      <tr key={order.id} className="transition hover:bg-cream-50/60">
                        <td className={`${tableClasses.td} font-semibold text-ink-900`}>
                          #{order.tracking_reference}
                        </td>
                        <td className={`${tableClasses.td} text-ink-700/70`}>
                          {order.buyer_name ?? '—'}
                        </td>
                        <td className={`${tableClasses.td} text-ink-700/70`}>
                          {order.seller_store_name ?? '—'}
                        </td>
                        <td className={tableClasses.td}>
                          <StatusBadge status={order.payment_status} />
                        </td>
                        <td className={`${tableClasses.td} price font-semibold`}>
                          {formatMinor(order.total_minor, order.currency)}
                        </td>
                        <td className={`${tableClasses.td} text-xs text-ink-700/50`}>
                          {order.created_at
                            ? new Date(order.created_at).toLocaleDateString('en-CA')
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </>
      )}

      <div id="moderation-queue" className="scroll-mt-28">
      <SectionCard
        title="Listings pending review"
        description="Approve to publish or reject with an operator reason."
        action={<span className="chip">{listings.data?.data.length ?? 0} open</span>}
        padded={false}
      >
        {listings.isPending && (
          <div className="p-5">
            <Spinner label="Loading pending listings" />
          </div>
        )}
        {listings.isError && (
          <div className="p-5">
            <RequestError
              error={listings.error}
              message="Could not load the moderation queue."
              onRetry={() => void listings.refetch()}
            />
          </div>
        )}
        {listings.isSuccess && listings.data.data.length === 0 && (
          <div className="p-5">
            <EmptyState title="Queue is clear">New submissions will appear here.</EmptyState>
          </div>
        )}
        {listings.isSuccess && listings.data.data.length > 0 && (
          <ul className="divide-y divide-cream-200/70">
            {listings.data.data.map((listing) => (
              <li key={listing.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink-900">{listing.title}</p>
                  <p className="mt-0.5 text-xs text-ink-700/50">
                    #{listing.id} · {listing.category?.name ?? 'Uncategorised'} ·{' '}
                    {listing.seller?.store_name ?? 'Unknown seller'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" onClick={() => openModeration(listing.id, 'reject')}>
                    Reject
                  </Button>
                  <Button onClick={() => openModeration(listing.id, 'approve')}>Approve</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
      </div>

      <ConfirmDialog
        open={moderationTarget !== null}
        title={`${moderationTarget?.action ?? ''} listing #${moderationTarget?.id ?? ''}`}
        description="This decision is recorded in the audit log. Provide the reason for your decision."
        confirmLabel={moderationTarget?.action === 'reject' ? 'Reject listing' : 'Approve listing'}
        tone={moderationTarget?.action === 'reject' ? 'danger' : 'primary'}
        confirmDisabled={!reason.trim()}
        isLoading={moderate.isPending}
        onCancel={() => setModerationTarget(null)}
        onConfirm={() => {
          if (moderationTarget) {
            moderate.mutate({ ...moderationTarget, reason: reason.trim() });
          }
        }}
      >
        <Field label="Operator reason" name="moderation_reason">
          <Textarea
            id="moderation_reason"
            name="moderation_reason"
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

export function AdminAuditPage() {
  useDocumentTitle('Audit log');
  const [page, setPage] = useState(1);
  const logs = useQuery({
    queryKey: ['admin', 'audit', page],
    queryFn: ({ signal }) => adminApi.auditLogs({ page, per_page: 20 }, signal),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="System"
        title="Audit log"
        description="An immutable trail of administrative and security-sensitive actions."
      />

      {logs.isPending && <Spinner label="Loading audit log" />}
      {logs.isError && <ErrorMessage message="Could not load audit log." />}
      {logs.isSuccess && logs.data.data.length === 0 && (
        <EmptyState title="No audit events recorded">
          Administrative actions will be listed here.
        </EmptyState>
      )}
      {logs.isSuccess && logs.data.data.length > 0 && (
        <div className="surface overflow-hidden">
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Time</th>
                  <th className={tableClasses.th}>Action</th>
                  <th className={tableClasses.th}>Actor</th>
                  <th className={tableClasses.th}>Target</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {logs.data.data.map((log) => (
                  <tr key={log.id} className="transition hover:bg-cream-50/60">
                    <td className={`${tableClasses.td} whitespace-nowrap text-xs text-ink-700/55`}>
                      {new Date(log.created_at).toLocaleString('en-CA')}
                    </td>
                    <td className={tableClasses.td}>
                      <span className="rounded-md bg-cream-100 px-2 py-1 font-mono text-[11px] text-ink-800">
                        {log.action}
                      </span>
                    </td>
                    <td className={`${tableClasses.td} text-ink-800`}>{log.actor ?? 'System'}</td>
                    <td className={`${tableClasses.td} text-xs text-ink-700/55`}>
                      {log.target_type}
                      {log.target_id ? ` #${log.target_id}` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={logs.data.meta.pagination?.last_page ?? 1}
            total={logs.data.meta.pagination?.total}
            onChange={setPage}
          />
        </div>
      )}
      {logs.isSuccess && logs.data.data.length === 0 && (
        <Pagination
          page={page}
          lastPage={logs.data.meta.pagination?.last_page ?? 1}
          total={logs.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}
    </div>
  );
}

export function AdminDisputesPage() {
  useDocumentTitle('Disputes');
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const disputes = useQuery({
    queryKey: ['admin', 'disputes', page],
    queryFn: ({ signal }) => adminApi.disputes({ page, per_page: 20 }, signal),
  });

  const rows = disputes.data?.data ?? [];
  const counts = {
    open: rows.filter((dispute) => dispute.status === 'open').length,
    in_review: rows.filter((dispute) => dispute.status === 'in_review').length,
    resolved: rows.filter((dispute) => dispute.status === 'resolved').length,
  };
  const filtered = filter ? rows.filter((dispute) => dispute.status === filter) : rows;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Trust & safety"
        title="Disputes"
        description="Buyer and seller cases across orders, with resolution notes stored in the audit log."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Open" value={counts.open} icon="disputes" tone={counts.open ? 'danger' : 'brand'} />
        <StatCard compact label="In review" value={counts.in_review} icon="clock" tone="brass" />
        <StatCard compact label="Resolved (page)" value={counts.resolved} icon="check" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          value={filter}
          onChange={(value) => setFilter(value)}
          options={[
            { value: '', label: 'All', count: rows.length },
            { value: 'open', label: 'Open', count: counts.open },
            { value: 'in_review', label: 'In review', count: counts.in_review },
            { value: 'resolved', label: 'Resolved', count: counts.resolved },
          ]}
        />
        <p className="text-xs text-ink-700/45">Newest cases first</p>
      </div>

      {disputes.isPending && <Spinner label="Loading disputes" />}
      {disputes.isError && (
        <RequestError
          error={disputes.error}
          message="Could not load disputes."
          onRetry={() => void disputes.refetch()}
        />
      )}
      {disputes.isSuccess && filtered.length === 0 && (
        <EmptyState title="No disputes in this view">
          {filter ? 'Try another status filter.' : 'There are no disputes filed.'}
        </EmptyState>
      )}
      {disputes.isSuccess && filtered.length > 0 && (
        <div className="surface overflow-hidden">
          <ul className="divide-y divide-cream-200/70">
            {filtered.map((dispute) => (
              <li key={dispute.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-ink-900">Case #{dispute.id}</p>
                    <StatusBadge status={dispute.status} />
                    <span className="text-xs text-ink-700/45">Order #{dispute.order_id}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.08em] text-brass-600">
                    {dispute.reason_code.replaceAll('_', ' ')}
                  </p>
                  <p className="mt-1.5 line-clamp-2 max-w-2xl text-sm text-ink-700/65">
                    {dispute.description}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-ink-700/40">
                    {new Date(dispute.created_at).toLocaleDateString('en-CA')}
                  </span>
                  <Link
                    to={`/admin/disputes/${dispute.id}`}
                    className="inline-flex min-h-9 items-center rounded-lg border border-cream-300 px-3 text-xs font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
                  >
                    View case
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            lastPage={disputes.data.meta.pagination?.last_page ?? 1}
            total={disputes.data.meta.pagination?.total}
            onChange={setPage}
          />
        </div>
      )}
      {disputes.isSuccess && filtered.length === 0 && (
        <Pagination
          page={page}
          lastPage={disputes.data.meta.pagination?.last_page ?? 1}
          total={disputes.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}
    </div>
  );
}
