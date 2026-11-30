import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { formatMinor } from '../../utils/format';
import { EmptyState, ErrorMessage, RequestError, Spinner, StatusBadge } from '../../components/ui/Feedback';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { Button } from '../../components/ui/Button';
import { Field, Textarea } from '../../components/ui/Field';
import { PageHeader, SectionCard, tableClasses } from '../../components/dashboard/DashboardUI';
import { isApiClientError, newIdempotencyKey } from '../../services/api/client';
import { accountApi, feedbackApi, ordersApi, paymentMethodsApi } from '../../services/api/endpoints';
import type { DisputePayload, Order } from '../../types/api';

export function MyBidsPage() {
  useDocumentTitle('My bids');
  const bids = useQuery({
    queryKey: ['my-bids'],
    queryFn: () => accountApi.myBids(50),
    refetchInterval: 15_000,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Bidding activity"
        title="My bids"
        description="Bids you have placed, including confidential automatic (proxy) bids."
        actions={
          <Link to="/search" className="btn-outline">
            Browse live lots
          </Link>
        }
      />
      {bids.isPending && <Spinner label="Loading your bids" />}
      {bids.isError && (
        <ErrorMessage message="Could not load your bids." onRetry={() => void bids.refetch()} />
      )}
      {bids.isSuccess && bids.data.data.length === 0 && (
        <EmptyState title="No bids yet">Place a bid on an auction to see it here.</EmptyState>
      )}
      {bids.isSuccess && bids.data.data.length > 0 && (
        <SectionCard padded={false}>
          <ul className="divide-y divide-cream-200">
            {bids.data.data.map((bid) => (
              <li
                key={bid.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition hover:bg-cream-50/60"
              >
                <div className="min-w-0">
                  {bid.listing_slug ? (
                    <Link
                      to={`/listings/${bid.listing_slug}`}
                      className="font-display text-lg text-ink-900 transition hover:text-brand-700"
                    >
                      {bid.listing_title ?? `Auction #${bid.auction_id}`}
                    </Link>
                  ) : (
                    <span className="font-display text-lg text-ink-900">
                      Auction #{bid.auction_id}
                    </span>
                  )}
                  <p className="mt-0.5 text-xs text-ink-700/60">
                    <span className="price font-semibold text-ink-900">
                      {formatMinor(bid.amount_minor, bid.currency)}
                    </span>{' '}
                    · {bid.bid_type === 'proxy' ? 'Automatic maximum' : 'Manual bid'} ·{' '}
                    {new Date(bid.accepted_at).toLocaleString('en-CA')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {bid.is_leading && <StatusBadge status="leading" />}
                  <StatusBadge status={bid.auction_status} />
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}

export function BuyerOrdersPage() {
  useDocumentTitle('My orders');
  const orders = useQuery({
    queryKey: ['orders'],
    queryFn: ordersApi.list,
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Purchases"
        title="My orders"
        description="Track auction wins, CAD checkout status and delivery updates."
      />
      {orders.isPending && <Spinner label="Loading orders" />}
      {orders.isError && (
        <ErrorMessage
          message="Could not load your orders."
          onRetry={() => void orders.refetch()}
        />
      )}
      {orders.isSuccess && orders.data.length === 0 && (
        <EmptyState title="No orders yet">Win an auction to create an order.</EmptyState>
      )}
      {orders.isSuccess && orders.data.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Order</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>Payment</th>
                  <th className={tableClasses.th}>Total</th>
                  <th className={tableClasses.th}>Date</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {orders.data.map((order) => (
                  <tr key={order.id} className="transition hover:bg-cream-50/60">
                    <td className={tableClasses.td}>
                      <Link
                        to={`/buyer/orders/${order.id}`}
                        className="font-semibold text-brand-700 hover:underline"
                      >
                        #{order.tracking_reference}
                      </Link>
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={order.status} />
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={order.payment_status} />
                    </td>
                    <td className={`${tableClasses.td} price font-display text-base text-ink-900`}>
                      {formatMinor(order.total_minor, order.currency)}
                    </td>
                    <td className={`${tableClasses.td} text-xs text-ink-700/55`}>
                      {new Date(order.created_at).toLocaleDateString('en-CA')}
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

function CheckoutPanel({ order }: { order: Order }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [methodId, setMethodId] = useState<number | null>(null);
  const [coupon, setCoupon] = useState('');

  const methods = useQuery({
    queryKey: ['payment-methods'],
    queryFn: ({ signal }) => paymentMethodsApi.list(signal),
  });

  const defaultMethod = methods.data?.find((method) => method.is_default) ?? methods.data?.[0];
  const selectedMethodId = methodId ?? defaultMethod?.id ?? null;

  const checkout = useMutation({
    mutationFn: () =>
      ordersApi.checkout(order.id, newIdempotencyKey('checkout'), {
        payment_method_id: selectedMethodId,
        coupon_code: coupon.trim() || null,
      }),
    onSuccess: (result) => {
      setError(null);
      if (result.checkout_url) {
        // Payment status is only ever trusted from the provider's signed webhook.
        window.location.assign(result.checkout_url);
      } else {
        setError('The payment provider did not return a checkout URL.');
      }
      return queryClient.invalidateQueries({ queryKey: ['order', order.id] });
    },
    onError: (mutationError: unknown) => {
      setError(
        isApiClientError(mutationError)
          ? mutationError.message
          : 'Unable to start checkout. Please try again.',
      );
    },
  });

  return (
    <div className="mt-6 rounded-2xl border border-ink-800 bg-ink-900 p-6 text-cream-50">
      <p className="eyebrow text-brass-300">Payment required</p>
      <h2 className="font-display mt-1 text-2xl text-cream-50">Complete your purchase</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-cream-100/70">
        Choose a saved card and apply a coupon. Your order is marked paid only after the payment
        provider confirms the charge.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="payment_method" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-100/55">
            Card
          </label>
          <select
            id="payment_method"
            value={selectedMethodId ?? ''}
            onChange={(event) => setMethodId(Number(event.target.value))}
            className="mt-1.5 min-h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-cream-50"
          >
            {(methods.data ?? []).map((method) => (
              <option key={method.id} value={method.id} className="text-ink-900">
                {method.brand.toUpperCase()} •••• {method.last4} · {String(method.exp_month).padStart(2, '0')}/{method.exp_year}
              </option>
            ))}
            {methods.data?.length === 0 && <option value="">No saved cards</option>}
          </select>
          <Link to="/account/payment-methods" className="mt-2 inline-block text-xs font-semibold text-brass-300 hover:underline">
            {methods.data?.length ? 'Manage cards' : 'Add a payment method'}
          </Link>
        </div>

        <div>
          <label htmlFor="coupon_code" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cream-100/55">
            Coupon code
          </label>
          <input
            id="coupon_code"
            value={coupon}
            onChange={(event) => setCoupon(event.target.value.toUpperCase())}
            placeholder="WELCOME10"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-white/15 bg-white/5 px-3 font-mono text-sm uppercase text-cream-50 placeholder:text-cream-100/30"
          />
          <p className="mt-2 text-xs text-cream-100/45">Discount is applied to this order before charging.</p>
        </div>
      </div>

      {error && <p className="mt-3 text-sm font-medium text-red-300">{error}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={checkout.isPending || !selectedMethodId}
          onClick={() => checkout.mutate()}
          className="btn-gold disabled:opacity-60"
        >
          {checkout.isPending
            ? 'Processing…'
            : `Pay ${formatMinor(order.total_minor, order.currency)}`}
        </button>
        {!selectedMethodId && (
          <Link to="/account/payment-methods" className="text-sm font-semibold text-brass-300 hover:underline">
            Add a card to continue
          </Link>
        )}
      </div>
    </div>
  );
}

function FeedbackForm({ order }: { order: Order }) {
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [done, setDone] = useState(false);

  const submit = useMutation({
    mutationFn: () => feedbackApi.create(order.id, { rating, comment: comment.trim() || undefined }),
    onSuccess: async () => {
      setDone(true);
      await queryClient.invalidateQueries({ queryKey: ['order', order.id] });
    },
  });

  if (order.has_feedback || done) {
    return (
      <section className="surface p-6">
        <h2 className="text-lg font-bold text-ink-900">Seller feedback</h2>
        <p className="mt-1 text-sm text-ink-700/60">Thanks — your feedback is published on the seller&rsquo;s profile.</p>
      </section>
    );
  }

  if (order.payment_status !== 'paid') {
    return null;
  }

  return (
    <section className="surface p-6">
      <h2 className="text-lg font-bold text-ink-900">Leave seller feedback</h2>
      <p className="mt-1 text-sm text-ink-700/55">Rate the transaction to help other buyers.</p>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit.mutate();
        }}
      >
        <label className="text-sm font-semibold text-ink-800" htmlFor="feedback_rating">
          Rating
        </label>
        <select
          id="feedback_rating"
          value={rating}
          onChange={(event) => setRating(Number(event.target.value))}
          className="min-h-11 max-w-40 rounded-xl border border-cream-300 bg-white px-3 text-sm"
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{'★'.repeat(value)} ({value})</option>
          ))}
        </select>
        <Field label="Comment (optional)" name="feedback_comment">
          <Textarea
            id="feedback_comment"
            rows={3}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Item as described, fast shipping…"
          />
        </Field>
        {submit.isError && <p className="text-sm text-red-600">Could not submit feedback.</p>}
        <div>
          <Button type="submit" isLoading={submit.isPending}>Submit feedback</Button>
        </div>
      </form>
    </section>
  );
}

function DisputeForm({ orderId }: { orderId: number | string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [reasonCode, setReasonCode] = useState<DisputePayload['reason_code']>('other');
  const [description, setDescription] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      ordersApi.createDispute(orderId, {
        reason_code: reasonCode,
        description: description.trim(),
      }),
    onSuccess: (dispute) => {
      toast.success('Dispute opened. Support will follow up in the case thread.');
      navigate(`/disputes/${dispute.id}`);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to open a dispute.'),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 surface p-6">
      <h2 className="font-semibold text-ink-900">Report a problem with this order</h2>
      <Field label="Reason" name="reason_code">
        <select
          id="reason_code"
          name="reason_code"
          value={reasonCode}
          onChange={(event) => setReasonCode(event.target.value)}
          className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
        >
          <option value="item_not_as_described">Item not as described</option>
          <option value="not_received">Not received</option>
          <option value="damaged">Damaged</option>
          <option value="other">Other</option>
        </select>
      </Field>
      <Field label="What happened?" name="dispute_description">
        <Textarea
          id="dispute_description"
          name="dispute_description"
          required
          maxLength={3000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </Field>
      <div>
        <Button type="submit" variant="secondary" isLoading={mutation.isPending}>
          Open dispute
        </Button>
      </div>
    </form>
  );
}

export function OrderDetailPage() {
  const { orderId = '' } = useParams();
  useDocumentTitle(`Order #${orderId}`);
  const queryClient = useQueryClient();
  const order = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.get(orderId),
  });
  const shipments = useQuery({
    queryKey: ['shipments', orderId],
    queryFn: () => ordersApi.shipments(orderId),
  });

  if (order.isPending) {
    return (
      <div className="mx-auto max-w-3xl">
        <Skeleton className="h-8 w-1/2" />
        <div className="mt-6">
          <Spinner label="Loading order" />
        </div>
      </div>
    );
  }

  if (order.isError) {
    return <ErrorMessage message="This order could not be loaded." />;
  }

  const item = order.data;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to="/buyer/orders" className="text-sm font-medium text-brand-700 hover:underline">
        ← All orders
      </Link>

      <div className="surface p-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-ink-900">Order #{item.tracking_reference}</h1>
            <p className="mt-1 text-sm text-ink-700/55">
              Placed {new Date(item.created_at).toLocaleString('en-CA')}
            </p>
          </div>
          <StatusBadge status={item.status} />
        </div>

        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-ink-700/55">Payment</dt>
            <dd className="mt-1"><StatusBadge status={item.payment_status} /></dd>
          </div>
          <div>
            <dt className="text-xs text-ink-700/55">Shipping</dt>
            <dd className="mt-1"><StatusBadge status={item.shipping_status} /></dd>
          </div>
          <div>
            <dt className="text-xs text-ink-700/55">Total</dt>
            <dd className="mt-1 text-lg font-bold">
              {formatMinor(item.total_minor, item.currency)}
            </dd>
          </div>
        </dl>

        {item.items && item.items.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="font-semibold text-ink-900">Items</h2>
            <ul className="mt-2 divide-y divide-cream-200">
              {item.items.map((line) => (
                <li key={line.id} className="flex justify-between py-2 text-sm">
                  <span>{line.title} × {line.quantity}</span>
                  <span className="font-medium">
                    {formatMinor(line.unit_price_minor * line.quantity, item.currency)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {Boolean(item.discount_minor) && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
            <span className="font-medium text-emerald-800">
              Coupon {item.coupon_code} applied
            </span>
            <span className="font-semibold text-emerald-800">
              −{formatMinor(item.discount_minor ?? 0, item.currency)}
            </span>
          </div>
        )}

        {item.fee_lines && item.fee_lines.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-5">
            <h2 className="font-semibold text-ink-900">Fees</h2>
            <ul className="mt-2 divide-y divide-cream-200">
              {item.fee_lines.map((fee) => (
                <li key={fee.fee_code} className="flex justify-between py-2 text-sm">
                  <span className="text-ink-700/70">{fee.description}</span>
                  <span>{formatMinor(fee.amount_minor, item.currency)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {item.payment_status === 'unpaid' && item.status !== 'cancelled' && (
          <CheckoutPanel order={item} />
        )}
      </div>

      <section className="surface p-6">
        <h2 className="text-lg font-bold text-ink-900">Shipping timeline</h2>
        <p className="mt-1 text-xs text-ink-700/55">
          Tracking details appear here only after the seller records a shipment.
        </p>
        {shipments.isPending && (
          <div className="mt-4 flex flex-col gap-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}
        {shipments.isError && (
          <div className="mt-4">
            <RequestError
              error={shipments.error}
              message="Could not load shipment updates."
              onRetry={() => void shipments.refetch()}
            />
          </div>
        )}
        {shipments.isSuccess && shipments.data.length === 0 && (
          <p className="mt-4 text-sm text-ink-700/55">No shipment has been recorded yet.</p>
        )}
        {shipments.isSuccess && shipments.data.length > 0 && (
          <ol className="mt-4 flex flex-col gap-3">
            {shipments.data.map((shipment) => (
              <li key={shipment.id} className="rounded-lg border border-slate-100 bg-cream-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-ink-900">{shipment.carrier}</p>
                  <StatusBadge status={shipment.status} />
                </div>
                <p className="mt-1 text-sm text-ink-700/70">
                  {shipment.tracking_number
                    ? `Tracking: ${shipment.tracking_number}`
                    : 'Tracking number not provided'}
                </p>
                <p className="mt-1 text-xs text-ink-700/55">
                  {shipment.shipped_at
                    ? `Shipped ${new Date(shipment.shipped_at).toLocaleString('en-CA')}`
                    : 'Shipment recorded'}

                  {shipment.delivered_at
                    ? ` · Delivered ${new Date(shipment.delivered_at).toLocaleString('en-CA')}`
                    : ''}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <FeedbackForm order={item} />

      <DisputeForm orderId={item.id} />

      <Button
        type="button"
        variant="secondary"
        onClick={() =>
          void Promise.all([
            queryClient.invalidateQueries({ queryKey: ['order', item.id] }),
            queryClient.invalidateQueries({ queryKey: ['shipments', item.id] }),
          ])
        }
      >
        Refresh status
      </Button>
    </div>
  );
}
