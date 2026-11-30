import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import {
  FilterChips,
  PageHeader,
  Pagination,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { sellerApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';

const filters = [
  { value: '', label: 'All' },
  { value: 'active', label: 'Live' },
  { value: 'extended', label: 'Extended' },
  { value: 'pending_review', label: 'Pending' },
  { value: 'closed_sold', label: 'Sold' },
  { value: 'closed_unsold', label: 'Unsold' },
];

function countdown(endsAt: string): string {
  const diff = new Date(endsAt).getTime() - Date.now();

  if (diff <= 0) {
    return 'Ended';
  }

  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);

  return days > 0 ? `${days}d ${hours}h` : `${hours}h ${minutes}m`;
}

export default function SellerAuctionsPage() {
  usePageMeta({
    title: 'Seller auctions',
    description: 'Your auctions and their bid activity.',
    path: '/seller/auctions',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const page = Number(searchParams.get('page') ?? '1');

  const auctions = useQuery({
    queryKey: ['seller', 'auctions', status, page],
    queryFn: () => sellerApi.auctions({ status, page, per_page: 20 }),
  });

  const setFilter = (nextStatus: string) => {
    const next = new URLSearchParams(searchParams);

    if (nextStatus) {
      next.set('status', nextStatus);
    } else {
      next.delete('status');
    }
    next.delete('page');
    setSearchParams(next);
  };

  const rows = auctions.data?.data ?? [];
  const live = rows.filter((auction) => ['active', 'extended'].includes(auction.status)).length;
  const totalBids = rows.reduce((total, auction) => total + (auction.bid_count ?? 0), 0);
  const sold = rows.filter((auction) => auction.status === 'closed_sold').length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Catalogue"
        title="My auctions"
        description="Bid activity and closing times for every auction you run."
        actions={
          <Link
            to="/seller/listings/new"
            className="inline-flex min-h-10 items-center rounded-xl bg-brand-700 px-4 text-sm font-semibold text-cream-50 transition hover:bg-brand-800"
          >
            New listing
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Live on this page" value={live} icon="auctions" />
        <StatCard compact label="Bids on this page" value={totalBids} icon="trendUp" tone="brass" />
        <StatCard compact label="Sold on this page" value={sold} icon="check" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips value={status} onChange={setFilter} options={filters} />
        <p className="text-xs text-ink-700/45">{auctions.data?.meta.pagination?.total ?? 0} auctions</p>
      </div>

      {auctions.isPending && <CardSkeleton rows={4} />}
      {auctions.isError && (
        <RequestError
          error={auctions.error}
          message="Could not load your auctions."
          onRetry={() => void auctions.refetch()}
        />
      )}
      {auctions.isSuccess && rows.length === 0 && (
        <EmptyState title="No auctions in this view">Try a different status filter.</EmptyState>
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
                  <th className={`${tableClasses.th} text-right`}>Current price</th>
                  <th className={tableClasses.th}>Ends</th>
                  <th className={`${tableClasses.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {rows.map((auction) => (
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
                        <span className="font-semibold text-ink-900">
                          {auction.listing_title ?? `Auction #${auction.id}`}
                        </span>
                      )}
                      <p className="mt-0.5 text-[11px] text-ink-700/40">
                        Starts {new Date(auction.starts_at).toLocaleDateString('en-CA')}
                      </p>
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={auction.status} />
                    </td>
                    <td className={`${tableClasses.td} font-semibold text-ink-800`}>
                      {auction.bid_count ?? 0}
                    </td>
                    <td className={`${tableClasses.td} price text-right font-semibold`}>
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
                      {auction.listing && (
                        <Link
                          to={`/seller/listings/${auction.listing.id}/edit`}
                          className="inline-flex min-h-9 items-center rounded-lg border border-cream-300 px-3 text-xs font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
                        >
                          Edit
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={auctions.data.meta.pagination?.last_page ?? 1}
            total={auctions.data.meta.pagination?.total}
            onChange={(next) => {
              const params = new URLSearchParams(searchParams);
              params.set('page', String(next));
              setSearchParams(params);
            }}
          />
        </SectionCard>
      )}
      {auctions.isSuccess && rows.length === 0 && (
        <Pagination
          page={page}
          lastPage={auctions.data.meta.pagination?.last_page ?? 1}
          total={auctions.data.meta.pagination?.total}
          onChange={(next) => {
            const params = new URLSearchParams(searchParams);
            params.set('page', String(next));
            setSearchParams(params);
          }}
        />
      )}
    </div>
  );
}
