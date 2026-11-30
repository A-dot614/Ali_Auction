import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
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
import { ordersApi, sellerApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';
import { ShipmentForm } from './ShipmentForm';

export default function SellerOrdersPage() {
  usePageMeta({
    title: 'Seller orders',
    description: 'Orders placed from your auctions, with shipment tracking.',
    path: '/seller/orders',
  });

  const [page, setPage] = useState(1);
  const [shippingFilter, setShippingFilter] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [editingShipmentId, setEditingShipmentId] = useState<number | null>(null);

  const orders = useQuery({
    queryKey: ['seller', 'orders', page],
    queryFn: () => sellerApi.orders({ page, per_page: 20 }),
  });

  const shipments = useQuery({
    queryKey: ['shipments', selectedOrderId],
    queryFn: () => ordersApi.shipments(selectedOrderId!),
    enabled: selectedOrderId !== null,
  });

  const rows = orders.data?.data ?? [];
  const filtered = shippingFilter
    ? rows.filter((order) => order.shipping_status === shippingFilter)
    : rows;
  const paid = rows.filter((order) => order.payment_status === 'paid').length;
  const awaitingShipment = rows.filter((order) => order.shipping_status === 'pending').length;
  const pageValue = rows
    .filter((order) => order.payment_status === 'paid')
    .reduce((total, order) => total + order.total_minor, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Fulfilment"
        title="Seller orders"
        description="Record carrier details and keep buyers updated from payment through delivery."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Paid on this page" value={paid} icon="payments" />
        <StatCard compact label="Awaiting shipment" value={awaitingShipment} icon="clock" tone={awaitingShipment ? 'brass' : 'ink'} />
        <StatCard compact label="Paid value (page)" value={formatMinor(pageValue)} icon="payouts" tone="brass" />
      </div>

      <FilterChips
        value={shippingFilter}
        onChange={setShippingFilter}
        options={[
          { value: '', label: 'All', count: rows.length },
          { value: 'pending', label: 'Awaiting' },
          { value: 'shipped', label: 'Shipped' },
          { value: 'delivered', label: 'Delivered' },
        ]}
      />

      {orders.isPending && <CardSkeleton rows={4} />}
      {orders.isError && (
        <RequestError
          error={orders.error}
          message="Could not load your seller orders."
          onRetry={() => void orders.refetch()}
        />
      )}
      {orders.isSuccess && filtered.length === 0 && (
        <EmptyState title="No orders in this view">
          {shippingFilter ? 'Try another shipping status.' : 'Orders from your auctions will appear here.'}
        </EmptyState>
      )}
      {orders.isSuccess && filtered.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Order</th>
                  <th className={tableClasses.th}>Buyer</th>
                  <th className={tableClasses.th}>Payment</th>
                  <th className={tableClasses.th}>Fulfilment</th>
                  <th className={`${tableClasses.th} text-right`}>Total</th>
                  <th className={`${tableClasses.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {filtered.map((order) => (
                  <tr key={order.id} className="transition hover:bg-cream-50/60">
                    <td className={tableClasses.td}>
                      <p className="font-semibold text-ink-900">#{order.tracking_reference}</p>
                      <p className="mt-0.5 text-[11px] text-ink-700/40">
                        {new Date(order.created_at).toLocaleDateString('en-CA')}
                      </p>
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
                    <td className={`${tableClasses.td} text-right`}>
                      <Button
                        type="button"
                        variant="secondary"
                        className="min-h-9 px-3 text-xs"
                        onClick={() => {
                          setSelectedOrderId(order.id);
                          setEditingShipmentId(null);
                        }}
                      >
                        Manage shipment
                      </Button>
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

      {selectedOrderId !== null && (
        <SectionCard
          title={`Shipments for order #${selectedOrderId}`}
          description="Add or update carrier details. Buyers are notified when a shipment is created."
          action={
            <Button type="button" variant="ghost" onClick={() => setSelectedOrderId(null)}>
              Close
            </Button>
          }
        >
          {shipments.isPending && <CardSkeleton rows={2} />}
          {shipments.isError && (
            <RequestError
              error={shipments.error}
              message="Could not load shipments for this order."
              onRetry={() => void shipments.refetch()}
            />
          )}
          {shipments.isSuccess && shipments.data.length === 0 && (
            <p className="text-sm text-ink-700/55">No shipment recorded for this order.</p>
          )}
          {shipments.isSuccess && shipments.data.length > 0 && (
            <ul className="flex flex-col gap-3">
              {shipments.data.map((shipment) => (
                <li key={shipment.id} className="rounded-xl border border-cream-200 bg-cream-50/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink-900">{shipment.carrier}</p>
                      <p className="text-sm text-ink-700/60">
                        {shipment.tracking_number ?? 'Tracking number not provided'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={shipment.status} />
                      <Button
                        type="button"
                        variant="secondary"
                        className="min-h-9 px-3 text-xs"
                        onClick={() =>
                          setEditingShipmentId((current) =>
                            current === shipment.id ? null : shipment.id,
                          )
                        }
                      >
                        {editingShipmentId === shipment.id ? 'Cancel edit' : 'Edit'}
                      </Button>
                    </div>
                  </div>
                  {editingShipmentId === shipment.id && (
                    <div className="mt-4 border-t border-cream-200 pt-4">
                      <ShipmentForm
                        shipment={shipment}
                        onSuccess={() => setEditingShipmentId(null)}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 border-t border-cream-200 pt-5">
            <h3 className="mb-3 text-sm font-semibold text-ink-900">Add a shipment</h3>
            <ShipmentForm orderId={selectedOrderId} />
          </div>
        </SectionCard>
      )}
    </div>
  );
}
