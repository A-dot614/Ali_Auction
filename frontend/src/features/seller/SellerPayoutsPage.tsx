import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import {
  PageHeader,
  Pagination,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { sellerApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';

export default function SellerPayoutsPage() {
  usePageMeta({
    title: 'Payouts',
    description: 'Read-only history of your seller payouts.',
    path: '/seller/payouts',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page') ?? '1');

  const payouts = useQuery({
    queryKey: ['seller', 'payouts', page],
    queryFn: () => sellerApi.payouts({ page, per_page: 20 }),
  });

  const setPage = (next: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(next));
    setSearchParams(params);
  };

  const rows = payouts.data?.data ?? [];
  const pending = rows
    .filter((payout) => payout.status === 'pending_approval')
    .reduce((total, payout) => total + payout.amount_minor, 0);
  const released = rows
    .filter((payout) => payout.status === 'released')
    .reduce((total, payout) => total + payout.amount_minor, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Money"
        title="Payouts"
        description="Read-only settlement history. Payouts remain pending approval until platform release is approved."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Pending on this page" value={formatMinor(pending)} icon="clock" tone="brass" />
        <StatCard compact label="Released on this page" value={formatMinor(released)} icon="check" />
        <StatCard compact label="Payout records" value={rows.length} icon="payouts" tone="ink" />
      </div>

      {payouts.isPending && <CardSkeleton rows={4} />}
      {payouts.isError && (
        <RequestError
          error={payouts.error}
          message="Could not load your payouts."
          onRetry={() => void payouts.refetch()}
        />
      )}
      {payouts.isSuccess && rows.length === 0 && (
        <EmptyState title="No payouts yet">
          Completed orders will appear here once settlement begins.
        </EmptyState>
      )}
      {payouts.isSuccess && rows.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Amount</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>Reference</th>
                  <th className={`${tableClasses.th} text-right`}>Created</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {rows.map((payout, index) => (
                  <tr key={`${payout.created_at}-${index}`} className="transition hover:bg-cream-50/60">
                    <td className={`${tableClasses.td} price font-semibold text-ink-900`}>
                      {formatMinor(payout.amount_minor, payout.currency ?? 'CAD')}
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={payout.status} />
                    </td>
                    <td className={`${tableClasses.td} text-xs text-ink-700/50`}>
                      {payout.description ?? payout.id ?? 'Settlement'}
                    </td>
                    <td className={`${tableClasses.td} whitespace-nowrap text-right text-xs text-ink-700/50`}>
                      {new Date(payout.created_at).toLocaleDateString('en-CA')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={payouts.data.meta.pagination?.last_page ?? 1}
            total={payouts.data.meta.pagination?.total}
            onChange={setPage}
          />
        </SectionCard>
      )}
      {payouts.isSuccess && rows.length === 0 && (
        <Pagination
          page={page}
          lastPage={payouts.data.meta.pagination?.last_page ?? 1}
          total={payouts.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}
    </div>
  );
}
