import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Input } from '../../components/ui/Field';
import { RequestError } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { PageHeader, SectionCard, tableClasses } from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';
import type { AdminCoupon } from '../../types/api';
import { formatMinor } from '../../utils/format';

export default function AdminCouponsPage() {
  usePageMeta({ title: 'Coupons', description: 'Create checkout promotions and discount codes.', path: '/admin/coupons' });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<AdminCoupon | null>(null);

  const coupons = useQuery({ queryKey: ['admin', 'coupons'], queryFn: adminApi.coupons });

  const create = useMutation({
    mutationFn: (payload: { code: string; type: 'percent' | 'fixed'; value: number; min_order_minor: number; max_uses: number | null }) =>
      adminApi.createCoupon(payload),
    onSuccess: async () => {
      toast.success('Coupon created.');
      setCreating(false);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not create the coupon.'),
  });

  const toggle = useMutation({
    mutationFn: (coupon: AdminCoupon) => adminApi.updateCoupon(coupon.id, { is_active: !coupon.is_active }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update the coupon.'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => adminApi.deleteCoupon(id),
    onSuccess: async () => {
      toast.success('Coupon removed.');
      setDeleting(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not remove the coupon.'),
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Growth"
        title="Coupons"
        description="Percentage or fixed-amount codes applied at checkout. Buyers can enter a code before paying."
        actions={<Button onClick={() => setCreating(true)}>New coupon</Button>}
      />

      <SectionCard title="Active promotions" padded={false}>
        {coupons.isError && (
          <div className="p-5"><RequestError message="Could not load coupons." error={coupons.error} onRetry={() => void coupons.refetch()} /></div>
        )}
        <div className="overflow-x-auto">
          <table className={tableClasses.table}>
            <thead className={tableClasses.head}>
              <tr>
                <th className={tableClasses.th}>Code</th>
                <th className={tableClasses.th}>Discount</th>
                <th className={tableClasses.th}>Minimum</th>
                <th className={tableClasses.th}>Uses</th>
                <th className={tableClasses.th}>Active</th>
                <th className={tableClasses.th}>Actions</th>
              </tr>
            </thead>
            <tbody className={tableClasses.body}>
              {(coupons.data ?? []).map((coupon) => (
                <tr key={coupon.id}>
                  <td className={`${tableClasses.td} font-mono text-sm font-semibold text-ink-900`}>{coupon.code}</td>
                  <td className={tableClasses.td}>
                    {coupon.type === 'percent' ? `${coupon.value}%` : formatMinor(coupon.value, 'CAD')}
                  </td>
                  <td className={tableClasses.td}>{formatMinor(coupon.min_order_minor, 'CAD')}</td>
                  <td className={tableClasses.td}>
                    {coupon.uses}
                    {coupon.max_uses ? ` / ${coupon.max_uses}` : ''}
                  </td>
                  <td className={tableClasses.td}>{coupon.is_active ? 'Active' : 'Paused'}</td>
                  <td className={tableClasses.td}>
                    <div className="flex gap-1.5">
                      <button type="button" className="btn-ghost text-xs" onClick={() => toggle.mutate(coupon)}>
                        {coupon.is_active ? 'Pause' : 'Activate'}
                      </button>
                      <button type="button" className="btn-ghost text-xs text-red-700" onClick={() => setDeleting(coupon)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {(coupons.data ?? []).length === 0 && (
                <tr><td className={tableClasses.td} colSpan={6}>No coupons yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 pt-16">
          <div className="w-full max-w-lg rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-lift)]">
            <h2 className="font-display text-xl text-ink-900">New coupon</h2>
            <form
              className="mt-4 grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                create.mutate({
                  code: String(form.get('code') ?? '').toUpperCase(),
                  type: String(form.get('type') ?? 'percent') as 'percent' | 'fixed',
                  value: form.get('type') === 'percent'
                    ? Number(form.get('value') ?? 0)
                    : Math.round(Number(form.get('value') ?? 0) * 100),
                  min_order_minor: Math.round(Number(form.get('min_order') ?? 0) * 100),
                  max_uses: form.get('max_uses') ? Number(form.get('max_uses')) : null,
                });
              }}
            >
              <Field label="Code" name="coupon_code">
                <Input id="coupon_code" name="code" required placeholder="WELCOME10" className="font-mono uppercase" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Type" name="coupon_type">
                  <select id="coupon_type" name="type" className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm">
                    <option value="percent">Percentage</option>
                    <option value="fixed">Fixed amount (CAD)</option>
                  </select>
                </Field>
                <Field label="Value" name="coupon_value">
                  <Input id="coupon_value" name="value" type="number" min="1" step="0.01" required />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Minimum order (CAD)" name="coupon_min">
                  <Input id="coupon_min" name="min_order" type="number" min="0" step="0.01" defaultValue="0" />
                </Field>
                <Field label="Maximum uses" name="coupon_max">
                  <Input id="coupon_max" name="max_uses" type="number" min="1" placeholder="Unlimited" />
                </Field>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setCreating(false)}>Cancel</Button>
                <Button type="submit" isLoading={create.isPending}>Create coupon</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete coupon"
          description={`Delete code ${deleting.code}? Orders that already used it are unaffected.`}
          confirmLabel="Delete"
          tone="danger"
          isLoading={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id)}
        />
      )}
    </div>
  );
}
