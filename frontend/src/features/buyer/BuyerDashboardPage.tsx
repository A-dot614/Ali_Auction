import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { EmptyState, RequestError } from '../../components/ui/Feedback';
import { PageHeader, SectionCard, StatCard } from '../../components/dashboard/DashboardUI';
import { DashboardIcons } from '../../components/dashboard/DashboardIcons';
import { accountApi } from '../../services/api/endpoints';

const links = [
  {
    key: 'active_bids',
    label: 'My bids',
    to: '/buyer/bids',
    hint: 'Track every bid you have placed',
    icon: 'auctions',
  },
  {
    key: 'watchlist_count',
    label: 'Watchlist',
    to: '/buyer/watchlist',
    hint: 'Auctions you are following',
    icon: 'listings',
  },
  {
    key: 'orders_total',
    label: 'Orders',
    to: '/buyer/orders',
    hint: 'Purchases and delivery status',
    icon: 'orders',
  },
  {
    key: 'unread_notifications',
    label: 'Notifications',
    to: '/notifications',
    hint: 'Updates from your auctions and orders',
    icon: 'clock',
  },
] as const;

export default function BuyerDashboardPage() {
  usePageMeta({
    title: 'Buyer dashboard',
    description: 'Your bids, watchlist, orders and notifications at a glance.',
    path: '/buyer/dashboard',
  });

  const dashboard = useQuery({
    queryKey: ['buyer-dashboard'],
    queryFn: accountApi.dashboard,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Buyer workspace"
        title="Buyer dashboard"
        description="Live counts from your account, refreshed whenever you return to this page."
        actions={
          <Link to="/search" className="btn-primary">
            Explore auctions
            <DashboardIcons.arrow className="size-4" />
          </Link>
        }
      />

      {dashboard.isPending && <CardSkeleton rows={4} />}
      {dashboard.isError && (
        <RequestError
          error={dashboard.error}
          message="Could not load your dashboard."
          onRetry={() => void dashboard.refetch()}
        />
      )}
      {dashboard.isSuccess && (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              label="Active bids"
              value={dashboard.data.active_bids}
              hint="Lots you are currently bidding on"
              icon="auctions"
              tone="brand"
              href="/buyer/bids"
            />
            <StatCard
              label="Leading bids"
              value={dashboard.data.leading_bids}
              hint="Auctions where you hold high bid"
              icon="verification"
              tone="brass"
              href="/buyer/bids"
            />
            <StatCard
              label="Won auctions"
              value={dashboard.data.won_auctions}
              hint="Lots won and ready for order"
              icon="payouts"
              tone="ink"
              href="/buyer/orders"
            />
            <StatCard
              label="Awaiting payment"
              value={dashboard.data.orders_awaiting_payment}
              hint="Orders needing checkout"
              icon="orders"
              tone={dashboard.data.orders_awaiting_payment > 0 ? 'danger' : 'brand'}
              href="/buyer/orders"
            />
          </div>

          <SectionCard
            title="Your shortcuts"
            description="Jump straight to your active bidding activity and account history."
          >
            {dashboard.data.active_bids === 0 &&
            dashboard.data.watchlist_count === 0 &&
            dashboard.data.orders_total === 0 ? (
              <div className="mb-5">
                <EmptyState title="Nothing to show yet">
                  Place a bid or add an auction to your watchlist to get started.
                </EmptyState>
              </div>
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              {links.map((link) => {
                const Icon = DashboardIcons[link.icon];
                return (
                  <Link
                    key={link.key}
                    to={link.to}
                    className="group surface surface-hover flex items-center justify-between p-5"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-brand-700 transition group-hover:bg-brand-50">
                        <Icon className="size-5" />
                      </span>
                      <div>
                        <p className="font-semibold text-ink-900 group-hover:text-brand-800">
                          {link.label}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-700/55">{link.hint}</p>
                      </div>
                    </div>
                    <span className="price font-display text-3xl leading-tight text-ink-900">
                      {dashboard.data[link.key]}
                    </span>
                  </Link>
                );
              })}
            </div>
          </SectionCard>
        </>
      )}
    </div>
  );
}
