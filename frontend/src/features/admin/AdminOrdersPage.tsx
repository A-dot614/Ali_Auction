import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { CardSkeleton } from '../../components/ui/Skeleton';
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
import type { Order } from '../../types/api';
import { formatMinor } from '../../utils/format';

const paymentFilters = [
  { value: '', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'refunded', label: 'Refunded' },
];

export default function AdminOrdersPage() {
  usePageMeta({ title: 'Orders', description: 'All marketplace orders.', path: '/admin/orders' });

  const [page, setPage] = useState(1);
  const [paymentFilter, setPaymentFilter] = useState('');
  const [editing, setEditing] = useState<Order | null>(null);
  const [status, setStatus] = useState('paid');
  const [paymentStatus, setPaymentStatus] = useState('paid');
  const [shippingStatus, setShippingStatus] = useState('pending');
  const [reason, setReason] = useState('');
  const queryClient = useQueryClient();
  const toast = useToast();

  const updateOrder = useMutation({
    mutationFn: () =>
      adminApi.updateOrder(editing!.id, {
        status,
        payment_status: paymentStatus,
        shipping_status: shippingStatus,
        reason: reason.trim(),
      }),
    onSuccess: async () => {
      toast.success('Order updated.');
      setEditing(null);
      setReason('');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update this order.'),
  });

  const openEditor = (order: Order) => {
    setEditing(order);
    setStatus(order.status);
    setPaymentStatus(order.payment_status);
    setShippingStatus(order.shipping_status);
    setReason('');
  };
  const orders = useQuery({
    queryKey: ['admin', 'orders', page],
    queryFn: () => adminApi.orders({ page, per_page: 20 }),
  });

  const rows = orders.data?.data ?? [];
  const filtered = paymentFilter
    ? rows.filter((order) => order.payment_status === paymentFilter)
    : rows;
  const paidRevenue = rows
    .filter((order) => order.payment_status === 'paid')
    .reduce((total, order) => total + order.total_minor, 0);
  const awaiting = rows.filter((order) => order.shipping_status === 'pending').length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Commerce"
        title="Orders"
        description="Payment and fulfilment state for every auction order, newest first."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard
          compact
          label="Paid on this page"
          value={formatMinor(paidRevenue)}
          icon="payouts"
          tone="brass"
        />
        <StatCard compact label="Orders on this page" value={rows.length} icon="orders" />
        <StatCard compact label="Awaiting shipment" value={awaiting} icon="clock" tone={awaiting ? 'danger' : 'ink'} />
      </div>

      <FilterChips value={paymentFilter} onChange={setPaymentFilter} options={paymentFilters} />

      {orders.isPending && <CardSkeleton rows={4} />}
      {orders.isError && (
        <RequestError
          error={orders.error}
          message="Could not load orders."
          onRetry={() => void orders.refetch()}
        />
      )}
      {orders.isSuccess && filtered.length === 0 && (
        <EmptyState title="No orders in this view">
          {paymentFilter ? 'Try another payment status.' : 'Orders will appear here as auctions close.'}
        </EmptyState>
      )}
      {orders.isSuccess && filtered.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Order</th>
                  <th className={tableClasses.th}>Buyer / seller</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>Payment</th>
                  <th className={tableClasses.th}>Shipping</th>
                  <th className={`${tableClasses.th} text-right`}>Total</th>
                  <th className={tableClasses.th}>Created</th>
                  <th className={tableClasses.th}>Actions</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {filtered.map((order) => (
                  <tr key={order.id} className="transition hover:bg-cream-50/60">
                    <td className={`${tableClasses.td} font-semibold text-ink-900`}>
                      <p>#{order.tracking_reference}</p>
                      <p className="mt-0.5 text-[11px] font-normal text-ink-700/40">Order {order.id}</p>
                    </td>
                    <td className={tableClasses.td}>
                      <p className="text-sm text-ink-800">{order.buyer?.name ?? '—'}</p>
                      <p className="text-[11px] text-ink-700/45">
                        {order.seller?.store_name ?? 'No seller store'}
                      </p>
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={order.status} />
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
                    <td className={`${tableClasses.td} whitespace-nowrap text-xs text-ink-700/50`}>
                      {new Date(order.created_at).toLocaleDateString('en-CA')}
                    </td>
                    <td className={tableClasses.td}>
                      <button type="button" className="btn-ghost text-xs" onClick={() => openEditor(order)}>
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={orders.data.meta.pagination?.last_page ?? 1}
            total={orders.data.meta.pagination?.total}
            onChange={setPage}
          />
        </SectionCard>
      )}
      {orders.isSuccess && filtered.length === 0 && (
        <Pagination
          page={page}
          lastPage={orders.data.meta.pagination?.last_page ?? 1}
          total={orders.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 pt-16">
          <div className="w-full max-w-lg rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-lift)]">
            <h2 className="font-display text-xl text-ink-900">Order #{editing.tracking_reference}</h2>
            <p className="mt-1 text-xs text-ink-700/50">Changes are audit-logged with your reason.</p>
            <form
              className="mt-4 grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                updateOrder.mutate();
              }}
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Status" name="order_status">
                  <select id="order_status" value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-11 rounded-xl border border-cream-300 bg-white px-2 text-sm">
                    {['pending', 'awaiting_payment', 'paid', 'shipped', 'completed', 'cancelled', 'refunded'].map((value) => (
                      <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Payment" name="order_payment">
                  <select id="order_payment" value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="min-h-11 rounded-xl border border-cream-300 bg-white px-2 text-sm">
                    {['unpaid', 'paid', 'partially_refunded', 'refunded'].map((value) => (
                      <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Shipping" name="order_shipping">
                  <select id="order_shipping" value={shippingStatus} onChange={(event) => setShippingStatus(event.target.value)} className="min-h-11 rounded-xl border border-cream-300 bg-white px-2 text-sm">
                    {['pending', 'not_required', 'shipped', 'delivered', 'returned'].map((value) => (
                      <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Reason" name="order_reason">
                <Input id="order_reason" required value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Recorded in the audit log" />
              </Field>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" isLoading={updateOrder.isPending} disabled={!reason.trim()}>Save order</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
