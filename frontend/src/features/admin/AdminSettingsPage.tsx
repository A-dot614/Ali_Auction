import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { RequestError, Spinner } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { PageHeader, SectionCard } from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';

type Values = Record<string, string | number | boolean | null>;

export default function AdminSettingsPage() {
  usePageMeta({ title: 'Settings', description: 'Platform fees and marketplace configuration.', path: '/admin/settings' });

  const queryClient = useQueryClient();
  const toast = useToast();
  const settings = useQuery({ queryKey: ['admin', 'settings'], queryFn: adminApi.settings });
  const [values, setValues] = useState<Values>({});

  useEffect(() => {
    if (settings.data) {
      setValues(settings.data.values);
    }
  }, [settings.data]);

  const save = useMutation({
    mutationFn: () => adminApi.updateSettings(values),
    onSuccess: async (data) => {
      setValues(data.values);
      toast.success('Settings saved.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not save settings.'),
  });

  if (settings.isPending) {
    return <Spinner label="Loading settings" />;
  }

  if (settings.isError) {
    return <RequestError message="Could not load platform settings." error={settings.error} onRetry={() => void settings.refetch()} />;
  }

  const numberValue = (key: string) => Number(values[key] ?? 0);
  const boolValue = (key: string) => Boolean(values[key]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="System"
        title="Platform settings"
        description="Control fees, commission, maintenance mode and marketplace defaults. Changes apply to new calculations immediately."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">Payment gateway</p>
          <p className="mt-1 font-display text-xl text-ink-900">{settings.data.payment_gateway}</p>
        </div>
        <div className="surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">Environment</p>
          <p className="mt-1 font-display text-xl text-ink-900">{settings.data.environment}</p>
        </div>
        <div className="surface p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">Maintenance</p>
          <p className="mt-1 font-display text-xl text-ink-900">{boolValue('marketplace.maintenance') ? 'On' : 'Off'}</p>
        </div>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <SectionCard title="Fees & commission">
            <div className="flex flex-col gap-4">
              <label className="flex items-center gap-2 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={boolValue('fees.rules_approved')}
                  onChange={(event) => setValues({ ...values, 'fees.rules_approved': event.target.checked })}
                />
                Enable fee rules
              </label>
              <Field label="Buyer premium (basis points)" name="buyer_premium" hint="100 bps = 1%. 0 disables the premium.">
                <Input
                  id="buyer_premium"
                  type="number"
                  min="0"
                  max="10000"
                  value={numberValue('fees.buyer_premium_basis_points')}
                  onChange={(event) => setValues({ ...values, 'fees.buyer_premium_basis_points': Number(event.target.value) })}
                />
              </Field>
              <Field label="Platform commission (basis points)" name="commission">
                <Input
                  id="commission"
                  type="number"
                  min="0"
                  max="10000"
                  value={numberValue('fees.commission_basis_points')}
                  onChange={(event) => setValues({ ...values, 'fees.commission_basis_points': Number(event.target.value) })}
                />
              </Field>
              <Field label="Commission payer" name="commission_payer">
                <select
                  id="commission_payer"
                  value={String(values['fees.commission_payer'] ?? 'seller')}
                  onChange={(event) => setValues({ ...values, 'fees.commission_payer': event.target.value })}
                  className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm"
                >
                  <option value="seller">Seller</option>
                  <option value="buyer">Buyer</option>
                </select>
              </Field>
              <Field label="Commission base" name="commission_base">
                <select
                  id="commission_base"
                  value={String(values['fees.commission_base'] ?? 'hammer')}
                  onChange={(event) => setValues({ ...values, 'fees.commission_base': event.target.value })}
                  className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm"
                >
                  <option value="hammer">Hammer price</option>
                  <option value="subtotal">Hammer + shipping</option>
                </select>
              </Field>
            </div>
          </SectionCard>

          <SectionCard title="Marketplace">
            <div className="flex flex-col gap-4">
              <label className="flex items-center gap-2 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={boolValue('marketplace.maintenance')}
                  onChange={(event) => setValues({ ...values, 'marketplace.maintenance': event.target.checked })}
                />
                Maintenance mode
              </label>
              <Field label="Support email" name="support_email">
                <Input
                  id="support_email"
                  type="email"
                  value={String(values['marketplace.support_email'] ?? '')}
                  onChange={(event) => setValues({ ...values, 'marketplace.support_email': event.target.value })}
                />
              </Field>
              <Field label="Default currency" name="default_currency">
                <Input
                  id="default_currency"
                  maxLength={3}
                  value={String(values['marketplace.default_currency'] ?? 'CAD')}
                  onChange={(event) => setValues({ ...values, 'marketplace.default_currency': event.target.value.toUpperCase() })}
                />
              </Field>
              <p className="text-xs leading-5 text-ink-700/50">
                Fee values apply to new orders. Existing orders keep the totals recorded when they were created.
              </p>
            </div>
          </SectionCard>
        </div>

        <div className="mt-5 flex justify-end">
          <Button type="submit" isLoading={save.isPending}>Save settings</Button>
        </div>
      </form>
    </div>
  );
}
