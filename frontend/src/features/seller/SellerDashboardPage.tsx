import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { useAuth } from '../auth/AuthContext';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import {
  MiniBarChart,
  PageHeader,
  ProgressBar,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { DashboardIcons } from '../../components/dashboard/DashboardIcons';
import { sellerApi } from '../../services/api/endpoints';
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

export default function SellerDashboardPage() {
  usePageMeta({
    title: 'Seller dashboard',
    description: 'Your selling performance, orders and payouts.',
    path: '/seller/dashboard',
  });

  const { user } = useAuth();
  const dashboard = useQuery({ queryKey: ['seller', 'dashboard'], queryFn: sellerApi.dashboard });
  const analytics = useQuery({ queryKey: ['seller', 'analytics'], queryFn: () => sellerApi.analytics() });
  const orders = useQuery({
    queryKey: ['seller', 'orders', 'recent'],
    queryFn: () => sellerApi.orders({ page: 1, per_page: 5 }),
  });
  const profile = useQuery({ queryKey: ['seller', 'profile'], queryFn: sellerApi.profile });

  const metrics = analytics.data ?? dashboard.data;
  const sellThrough = Math.round(Number(metrics?.sell_through_rate ?? 0) * 100);
  const salesByMonth = analytics.data?.sales_by_month ?? [];
  const series = lastSixMonths().map((month) => {
    const row = salesByMonth.find((entry) => entry.month === month);

    return { label: monthLabel(month), value: row?.gmv_minor ?? 0, secondary: row?.orders ?? 0 };
  });
  const topListings = analytics.data?.top_listings ?? [];
  const recentOrders = orders.data?.data ?? [];
  const verification = profile.data?.verification_status ?? 'not_submitted';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Seller workspace"
        title={`Welcome back${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        description="Your listings, auction momentum and settlement status at a glance."
        actions={
          <>
            <Link
              to="/seller/onboarding"
              className="inline-flex min-h-10 items-center rounded-xl border border-cream-300 bg-white px-4 text-sm font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800"
            >
              Seller setup
            </Link>
            <Link
              to="/seller/listings/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-cream-50 transition hover:bg-brand-800"
            >
              New listing
              <DashboardIcons.arrow className="size-4" />
            </Link>
          </>
        }
      />

      {dashboard.isPending && <CardSkeleton rows={2} />}
      {dashboard.isError && (
        <RequestError
          error={dashboard.error}
          message="Could not load your seller dashboard."
          onRetry={() => void dashboard.refetch()}
        />
      )}

      {analytics.isError && (
        <RequestError
          error={analytics.error}
          message="Could not load sales analytics. Summary figures may be incomplete."
          onRetry={() => void analytics.refetch()}
        />
      )}

      {metrics && (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              label="Paid GMV"
              value={formatMinor(metrics.gmv_minor)}
              hint={`${metrics.orders_total} orders in total`}
              icon="payouts"
              tone="brass"
            />
            <StatCard
              label="Bids received"
              value={metrics.bids_received}
              hint={`${metrics.unique_bidders} unique bidders`}
              icon="auctions"
              tone="brand"
              href="/seller/auctions"
            />
            <StatCard
              label="Live auctions"
              value={metrics.auctions_active}
              hint={`${metrics.auctions_ended} ended · ${metrics.auctions_sold} sold`}
              icon="clock"
              tone="ink"
              href="/seller/auctions?status=active"
            />
            <StatCard
              label="Pending payouts"
              value={formatMinor(metrics.pending_payout_minor)}
              hint="Awaiting platform release"
              icon="orders"
              href="/seller/payouts"
            />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
            <SectionCard
              title="Sales performance"
              description="Paid GMV across the last six months."
              action={<span className="chip">CAD</span>}
            >
              <MiniBarChart
                data={series}
                formatValue={(value) => formatMinor(value)}
                emptyLabel="No paid orders yet. Sales will chart here."
              />
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-cream-200/70 pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">This period</p>
                  <p className="price mt-1 text-sm font-bold text-ink-900">
                    {formatMinor(series.reduce((total, point) => total + point.value, 0))}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">Orders</p>
                  <p className="price mt-1 text-sm font-bold text-ink-900">
                    {series.reduce((total, point) => total + (point.secondary ?? 0), 0)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">Sell-through</p>
                  <p className="price mt-1 text-sm font-bold text-ink-900">{sellThrough}%</p>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Account & payouts" description="Verification and settlement readiness.">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-cream-50 p-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-700/40">
                      Store
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-ink-900">
                      {profile.data?.store_name ?? 'Seller profile'}
                    </p>
                  </div>
                  <StatusBadge status={verification} />
                </div>
                <ProgressBar
                  value={sellThrough}
                  label="Sell-through rate"
                  hint={`${metrics.auctions_sold} sold out of ${metrics.auctions_ended} ended auctions.`}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-cream-200 p-3">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">Published</p>
                    <p className="price mt-1 text-xl font-bold text-ink-900">{metrics.listings_published}</p>
                    <p className="text-[10px] text-ink-700/40">of {metrics.listings_total} listings</p>
                  </div>
                  <div className="rounded-xl border border-cream-200 p-3">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-ink-700/40">In review</p>
                    <p className="price mt-1 text-xl font-bold text-ink-900">{metrics.listings_pending_review}</p>
                    <Link to="/seller/listings" className="text-[10px] font-semibold text-brand-700 hover:underline">
                      Manage listings
                    </Link>
                  </div>
                </div>
                {metrics.open_disputes > 0 && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {metrics.open_disputes} open dispute{metrics.open_disputes === 1 ? '' : 's'} need attention.
                  </p>
                )}
              </div>
            </SectionCard>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.25fr_1fr]">
            <SectionCard
              title="Recent orders"
              description="Your five newest sales."
              action={
                <Link to="/seller/orders" className="link-quiet">
                  All orders →
                </Link>
              }
              padded={false}
            >
              {orders.isPending && (
                <div className="p-5">
                  <CardSkeleton rows={2} />
                </div>
              )}
              {orders.isError && (
                <div className="p-5">
                  <RequestError
                    error={orders.error}
                    message="Could not load recent orders."
                    onRetry={() => void orders.refetch()}
                  />
                </div>
              )}
              {orders.isSuccess && recentOrders.length === 0 && (
                <div className="p-5">
                  <EmptyState title="No orders yet">Orders from your auctions will appear here.</EmptyState>
                </div>
              )}
              {orders.isSuccess && recentOrders.length > 0 && (
                <div className={tableClasses.wrap}>
                  <table className={tableClasses.table}>
                    <thead className={tableClasses.head}>
                      <tr>
                        <th className={tableClasses.th}>Order</th>
                        <th className={tableClasses.th}>Buyer</th>
                        <th className={tableClasses.th}>Payment</th>
                        <th className={tableClasses.th}>Shipping</th>
                        <th className={`${tableClasses.th} text-right`}>Total</th>
                      </tr>
                    </thead>
                    <tbody className={tableClasses.body}>
                      {recentOrders.map((order) => (
                        <tr key={order.id} className="transition hover:bg-cream-50/60">
                          <td className={`${tableClasses.td} font-semibold text-ink-900`}>
                            #{order.tracking_reference}
                          </td>
                          <td className={`${tableClasses.td} text-ink-700/70`}>
                            {order.buyer?.name ?? order.buyer_name ?? '—'}
                          </td>
                          <td className={tableClasses.td}>
                            <StatusBadge status={order.payment_status} />
                          </td>
                          <td className={tableClasses.td}>
                            <StatusBadge status={order.shipping_status} />
                          </td>
                          <td className={`${tableClasses.td} price text-right font-semibold`}>
                            {formatMinor(order.total_minor, order.currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>

            <SectionCard title="Top listings" description="Ranked by bid activity across your auctions." padded={false}>
              {topListings.length === 0 ? (
                <div className="p-5">
                  <EmptyState title="No auction activity yet">
                    Publish a listing to start collecting bids.
                  </EmptyState>
                </div>
              ) : (
                <ul className="divide-y divide-cream-200/70">
                  {topListings.map((listing, index) => (
                    <li key={listing.listing_id} className="flex items-center gap-3 px-5 py-3.5">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-[11px] font-bold text-ink-700/60">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/seller/listings/${listing.listing_id}/edit`}
                          className="block truncate text-sm font-semibold text-ink-900 hover:text-brand-700"
                        >
                          {listing.title ?? `Listing #${listing.listing_id}`}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-ink-700/45">
                          {listing.bid_count} bids
                          {listing.status ? ` · ${listing.status.replaceAll('_', ' ')}` : ''}
                        </p>
                      </div>
                      <p className="price shrink-0 text-sm font-bold text-ink-900">
                        {formatMinor(listing.current_price_minor ?? listing.hammer_price_minor)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </SectionCard>
          </div>
        </>
      )}

      {dashboard.isSuccess && !metrics && (
        <EmptyState title="No summary available">Your seller summary is not available yet.</EmptyState>
      )}
    </div>
  );
}
