import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { EmptyState, RequestError, Spinner, StatusBadge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { PageHeader, SectionCard, tableClasses } from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { offersApi } from '../../services/api/endpoints';
import type { Offer } from '../../types/api';
import { formatMinor } from '../../utils/format';

export function OffersPage() {
  useDocumentTitle('Offers');
  const queryClient = useQueryClient();
  const toast = useToast();
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [countering, setCountering] = useState<number | null>(null);
  const [counterAmount, setCounterAmount] = useState('');

  const offers = useQuery({ queryKey: ['offers'], queryFn: () => offersApi.list({ per_page: 50 }) });

  const respond = useMutation({
    mutationFn: ({ id, action, counter }: { id: number; action: 'accept' | 'decline' | 'counter'; counter?: number }) =>
      offersApi.respond(id, { action, counter_amount_minor: counter }),
    onSuccess: async (_data, variables) => {
      toast.success(
        variables.action === 'accept'
          ? 'Offer accepted. An order has been created.'
          : variables.action === 'counter'
            ? 'Counter-offer sent.'
            : 'Offer declined.',
      );
      setCountering(null);
      setCounterAmount('');
      await queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update this offer.'),
  });

  const buyerAction = useMutation({
    mutationFn: ({ id, action }: { id: number; action: 'accept' | 'withdraw' }) =>
      action === 'accept' ? offersApi.acceptCounter(id) : offersApi.withdraw(id),
    onSuccess: async (_data, variables) => {
      toast.success(variables.action === 'accept' ? 'Counter-offer accepted. Complete payment.' : 'Offer withdrawn.');
      await queryClient.invalidateQueries({ queryKey: ['offers'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update this offer.'),
  });

  const rows = (offers.data?.data ?? []).filter((offer) =>
    tab === 'incoming' ? !offer.is_mine : offer.is_mine,
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Negotiation"
        title="Offers"
        description="Best Offers on auction lots. Sellers can accept, decline or counter; buyers can accept a counter or withdraw."
      />

      <div className="flex gap-1 rounded-xl border border-cream-200 bg-white p-1">
        {(['incoming', 'outgoing'] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold capitalize transition ${
              tab === value ? 'bg-brand-700 text-cream-50' : 'text-ink-700/70 hover:bg-cream-100'
            }`}
          >
            {value === 'incoming' ? 'Offers received' : 'My offers'}
          </button>
        ))}
      </div>

      {offers.isPending && <Spinner label="Loading offers" />}
      {offers.isError && (
        <RequestError message="Could not load offers." error={offers.error} onRetry={() => void offers.refetch()} />
      )}

      {offers.isSuccess && rows.length === 0 && (
        <EmptyState title={tab === 'incoming' ? 'No offers received yet' : 'No offers sent yet'}>
          <p className="text-sm text-ink-700/55">
            {tab === 'incoming'
              ? 'When a buyer makes a Best Offer on one of your lots it appears here.'
              : 'Open a live auction and choose “Make an offer” to negotiate.'}
          </p>
        </EmptyState>
      )}

      {rows.length > 0 && (
        <SectionCard title={tab === 'incoming' ? 'Received' : 'Sent'} padded={false}>
          <div className="overflow-x-auto">
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Item</th>
                  <th className={tableClasses.th}>Amount</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>From</th>
                  <th className={tableClasses.th}>Actions</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {rows.map((offer: Offer) => (
                  <tr key={offer.id} className="align-top">
                    <td className={tableClasses.td}>
                      {offer.listing ? (
                        <Link to={`/listings/${offer.listing.slug}`} className="font-semibold text-brand-700 hover:underline">
                          {offer.listing.title}
                        </Link>
                      ) : (
                        `Auction #${offer.auction_id}`
                      )}
                      {offer.message && <p className="mt-0.5 max-w-64 text-xs text-ink-700/50">“{offer.message}”</p>}
                    </td>
                    <td className={`${tableClasses.td} price`}>
                      <p>{formatMinor(offer.amount_minor, offer.currency)}</p>
                      {offer.counter_amount_minor && (
                        <p className="text-xs text-brass-700">Counter {formatMinor(offer.counter_amount_minor, offer.currency)}</p>
                      )}
                    </td>
                    <td className={tableClasses.td}><StatusBadge status={offer.status} /></td>
                    <td className={tableClasses.td}>{offer.buyer?.name ?? '—'}</td>
                    <td className={tableClasses.td}>
                      <div className="flex flex-wrap gap-1.5">
                        {!offer.is_mine && offer.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="btn-ghost text-xs"
                              onClick={() => respond.mutate({ id: offer.id, action: 'accept' })}
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn-ghost text-xs"
                              onClick={() => {
                                setCountering(offer.id);
                                setCounterAmount(((offer.amount_minor * 1.1) / 100).toFixed(2));
                              }}
                            >
                              Counter
                            </button>
                            <button
                              type="button"
                              className="btn-ghost text-xs text-red-700"
                              onClick={() => respond.mutate({ id: offer.id, action: 'decline' })}
                            >
                              Decline
                            </button>
                          </>
                        )}
                        {offer.is_mine && offer.status === 'countered' && (
                          <>
                            <button
                              type="button"
                              className="btn-ghost text-xs"
                              onClick={() => buyerAction.mutate({ id: offer.id, action: 'accept' })}
                            >
                              Accept counter
                            </button>
                            <button
                              type="button"
                              className="btn-ghost text-xs text-red-700"
                              onClick={() => buyerAction.mutate({ id: offer.id, action: 'withdraw' })}
                            >
                              Withdraw
                            </button>
                          </>
                        )}
                        {offer.is_mine && offer.status === 'pending' && (
                          <button
                            type="button"
                            className="btn-ghost text-xs text-red-700"
                            onClick={() => buyerAction.mutate({ id: offer.id, action: 'withdraw' })}
                          >
                            Withdraw
                          </button>
                        )}
                        {offer.order_id && (
                          <Link to={`/buyer/orders/${offer.order_id}`} className="btn-ghost text-xs">
                            View order
                          </Link>
                        )}
                      </div>

                      {countering === offer.id && (
                        <form
                          className="mt-2 flex items-center gap-2"
                          onSubmit={(event) => {
                            event.preventDefault();
                            respond.mutate({
                              id: offer.id,
                              action: 'counter',
                              counter: Math.round(Number(counterAmount) * 100),
                            });
                          }}
                        >
                          <Input
                            aria-label="Counter amount"
                            type="number"
                            min="1"
                            step="0.01"
                            value={counterAmount}
                            onChange={(event) => setCounterAmount(event.target.value)}
                            className="w-28"
                          />
                          <Button type="submit" className="min-h-9 px-3 text-xs">Send</Button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
