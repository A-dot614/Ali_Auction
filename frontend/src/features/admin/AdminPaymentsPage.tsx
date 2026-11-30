import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Input, Textarea } from '../../components/ui/Field';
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
import { isApiClientError, newIdempotencyKey } from '../../services/api/client';
import { adminApi, paymentsApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';

const statusFilters = [
  { value: '', label: 'All' },
  { value: 'captured', label: 'Captured' },
  { value: 'pending', label: 'Pending' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'failed', label: 'Failed' },
];

export default function AdminPaymentsPage() {
  usePageMeta({
    title: 'Payments',
    description: 'Payment transactions and operator refunds.',
    path: '/admin/payments',
  });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [paymentId, setPaymentId] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const payments = useQuery({
    queryKey: ['admin', 'payments', page],
    queryFn: () => adminApi.payments({ page, per_page: 20 }),
  });

  const refund = useMutation({
    mutationFn: () =>
      paymentsApi.refund(Number(paymentId), {
        amount_minor: Math.round(Number(amount) * 100),
        reason: reason.trim(),
        idempotency_key: newIdempotencyKey('refund'),
      }),
    onSuccess: async (result) => {
      // Success is reported only from the API response.
      toast.success(`Refund ${result.status}: ${formatMinor(result.amount_minor, result.currency ?? 'CAD')}.`);
      setError(null);
      setConfirmOpen(false);
      setAmount('');
      setReason('');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'payments'] });
    },
    onError: (mutationError: unknown) => {
      if (isApiClientError(mutationError) && mutationError.details?.reason) {
        setError('The refund API rejected the operator reason. No refund was created.');
      } else {
        setError(
          isApiClientError(mutationError)
            ? `${mutationError.message} No refund was created.`
            : 'The refund could not be completed. No refund was created.',
        );
      }
      setConfirmOpen(false);
    },
  });

  const amountValid = Number.isFinite(Number(amount)) && Number(amount) > 0;
  const rows = payments.data?.data ?? [];
  const filtered = statusFilter ? rows.filter((payment) => payment.status === statusFilter) : rows;
  const captured = rows
    .filter((payment) => payment.status === 'captured')
    .reduce((total, payment) => total + payment.amount_minor, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Money"
        title="Payments"
        description="Capture history, refunds and the payment-provider trail for every order."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Captured (page)" value={formatMinor(captured)} icon="payments" tone="brass" />
        <StatCard compact label="Transactions (page)" value={rows.length} icon="orders" />
        <StatCard
          compact
          label="Refundable"
          value={rows.filter((payment) => payment.status === 'captured').length}
          icon="payouts"
        />
      </div>

      <SectionCard
        title="Issue a refund"
        description="A reason is required and stored in the audit log. Refunds are only confirmed when the payment API returns a refund record."
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setError(null);
            setConfirmOpen(true);
          }}
          className="flex flex-col gap-3"
        >
          <div className="grid gap-3 sm:grid-cols-[1.3fr_0.7fr]">
            <Field label="Payment" name="payment_id">
              <select
                id="payment_id"
                name="payment_id"
                required
                value={paymentId}
                onChange={(event) => setPaymentId(event.target.value)}
                className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
              >
                <option value="">Select a payment</option>
                {rows.map((payment) => (
                  <option key={payment.id} value={payment.id}>
                    #{payment.id} · {formatMinor(payment.amount_minor, payment.currency)} · {payment.status}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount (CAD)" name="refund_amount">
              <Input
                id="refund_amount"
                name="refund_amount"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </Field>
          </div>
          <Field label="Operator reason" name="refund_reason">
            <Textarea
              id="refund_reason"
              name="refund_reason"
              required
              rows={2}
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Field>
          <div>
            <Button type="submit" variant="danger" disabled={!paymentId || !amountValid || !reason.trim()}>
              Review refund
            </Button>
          </div>
        </form>
        {error && (
          <p className="mt-3 text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
      </SectionCard>

      <FilterChips value={statusFilter} onChange={setStatusFilter} options={statusFilters} />

      {payments.isPending && <CardSkeleton rows={4} />}
      {payments.isError && (
        <RequestError
          error={payments.error}
          message="Could not load payments."
          onRetry={() => void payments.refetch()}
        />
      )}
      {payments.isSuccess && filtered.length === 0 && (
        <EmptyState title="No payments in this view">
          {statusFilter ? 'Try another status.' : 'Transactions will appear here.'}
        </EmptyState>
      )}
      {payments.isSuccess && filtered.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Payment</th>
                  <th className={tableClasses.th}>Order</th>
                  <th className={tableClasses.th}>Provider</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={`${tableClasses.th} text-right`}>Amount</th>
                  <th className={tableClasses.th}>Created</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {filtered.map((payment) => (
                  <tr key={payment.id} className="transition hover:bg-cream-50/60">
                    <td className={`${tableClasses.td} font-semibold text-ink-900`}>#{payment.id}</td>
                    <td className={`${tableClasses.td} text-ink-700/70`}>
                      {payment.order_reference ?? payment.order_id ?? '—'}
                    </td>
                    <td className={tableClasses.td}>
                      <span className="rounded-md bg-cream-100 px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-700/60">
                        {payment.provider}
                      </span>
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className={`${tableClasses.td} price text-right font-semibold`}>
                      {formatMinor(payment.amount_minor, payment.currency)}
                    </td>
                    <td className={`${tableClasses.td} whitespace-nowrap text-xs text-ink-700/50`}>
                      {new Date(payment.created_at).toLocaleDateString('en-CA')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={payments.data.meta.pagination?.last_page ?? 1}
            total={payments.data.meta.pagination?.total}
            onChange={setPage}
          />
        </SectionCard>
      )}
      {payments.isSuccess && filtered.length === 0 && (
        <Pagination
          page={page}
          lastPage={payments.data.meta.pagination?.last_page ?? 1}
          total={payments.data.meta.pagination?.total}
          onChange={setPage}
        />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm refund"
        description={`Refund ${formatMinor(Math.round(Number(amount) * 100))} for payment #${paymentId}. This cannot be undone.`}
        confirmLabel="Issue refund"
        tone="danger"
        isLoading={refund.isPending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => refund.mutate()}
      >
        <p className="whitespace-pre-wrap rounded-lg bg-cream-100 p-3 text-sm text-ink-800">
          {reason}
        </p>
      </ConfirmDialog>
    </div>
  );
}
