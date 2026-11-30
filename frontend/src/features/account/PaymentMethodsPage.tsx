import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { EmptyState, ErrorMessage, Spinner } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { paymentMethodsApi } from '../../services/api/endpoints';
import type { PaymentMethodPayload } from '../../types/api';

const emptyForm: PaymentMethodPayload = {
  card_number: '',
  exp_month: 1,
  exp_year: new Date().getFullYear() + 2,
  cvc: '',
  holder_name: '',
  billing_postal: '',
  is_default: false,
};

export default function PaymentMethodsPage() {
  useDocumentTitle('Payment methods');
  const queryClient = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState<PaymentMethodPayload>(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const methods = useQuery({ queryKey: ['payment-methods'], queryFn: ({ signal }) => paymentMethodsApi.list(signal) });

  const create = useMutation({
    mutationFn: () => paymentMethodsApi.create(form),
    onSuccess: async () => {
      toast.success('Card saved.');
      setForm(emptyForm);
      setShowForm(false);
      await queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not save this card.'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => paymentMethodsApi.remove(id),
    onSuccess: async () => {
      toast.success('Card removed.');
      await queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not remove this card.'),
  });

  const makeDefault = useMutation({
    mutationFn: (id: number) => paymentMethodsApi.setDefault(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['payment-methods'] });
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    create.mutate();
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-brass-600">Account</p>
          <h1 className="font-display mt-2 text-3xl leading-tight text-ink-900">Payment methods</h1>
          <p className="mt-1.5 text-sm text-ink-700/55">
            Saved cards speed up auction checkout. Card numbers are never stored — only the brand and last four digits.
          </p>
        </div>
        <Button onClick={() => setShowForm((current) => !current)}>
          {showForm ? 'Close' : 'Add card'}
        </Button>
      </header>

      {methods.isPending && <Spinner label="Loading payment methods" />}
      {methods.isError && <ErrorMessage message="Could not load your payment methods." />}

      {methods.data && methods.data.length === 0 && !showForm && (
        <EmptyState title="No saved cards yet">
          <p className="text-sm text-ink-700/55">
            Add a card to check out in one step. This demo marketplace uses a sandbox card processor.
          </p>
        </EmptyState>
      )}

      {methods.data && methods.data.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {methods.data.map((method) => (
            <div key={method.id} className="surface flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg capitalize text-ink-900">{method.brand}</p>
                  <p className="font-mono text-sm tracking-widest text-ink-700/70">•••• {method.last4}</p>
                </div>
                {method.is_default && (
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brand-700">
                    Default
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-700/50">
                Expires {String(method.exp_month).padStart(2, '0')}/{method.exp_year}
                {method.holder_name ? ` · ${method.holder_name}` : ''}
              </p>
              <div className="flex gap-2">
                {!method.is_default && (
                  <button type="button" className="btn-ghost text-xs" onClick={() => makeDefault.mutate(method.id)}>
                    Set default
                  </button>
                )}
                <button
                  type="button"
                  className="btn-ghost text-xs text-red-700"
                  onClick={() => remove.mutate(method.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showForm || (methods.data?.length === 0 && !methods.isPending)) && (
        <form onSubmit={handleSubmit} className="surface grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <p className="font-display text-lg text-ink-900">Add a card</p>
            <p className="mt-1 text-xs text-ink-700/50">
              Demo mode accepts any valid-looking test card, for example 4242 4242 4242 4242.
            </p>
          </div>
          <div className="sm:col-span-2">
            <Field label="Card number" name="card_number">
              <Input
                id="card_number"
                inputMode="numeric"
                autoComplete="cc-number"
                required
                value={form.card_number}
                onChange={(event) => setForm({ ...form, card_number: event.target.value })}
                placeholder="4242 4242 4242 4242"
              />
            </Field>
          </div>
          <Field label="Expiry month" name="exp_month">
            <Input
              id="exp_month"
              type="number"
              min={1}
              max={12}
              required
              value={form.exp_month}
              onChange={(event) => setForm({ ...form, exp_month: Number(event.target.value) })}
            />
          </Field>
          <Field label="Expiry year" name="exp_year">
            <Input
              id="exp_year"
              type="number"
              min={new Date().getFullYear()}
              max={2100}
              required
              value={form.exp_year}
              onChange={(event) => setForm({ ...form, exp_year: Number(event.target.value) })}
            />
          </Field>
          <Field label="Security code" name="cvc">
            <Input
              id="cvc"
              inputMode="numeric"
              autoComplete="cc-csc"
              required
              value={form.cvc}
              onChange={(event) => setForm({ ...form, cvc: event.target.value })}
              placeholder="123"
            />
          </Field>
          <Field label="Name on card" name="holder_name">
            <Input
              id="holder_name"
              autoComplete="cc-name"
              required
              value={form.holder_name}
              onChange={(event) => setForm({ ...form, holder_name: event.target.value })}
            />
          </Field>
          <Field label="Billing postal code" name="billing_postal">
            <Input
              id="billing_postal"
              autoComplete="postal-code"
              value={form.billing_postal ?? ''}
              onChange={(event) => setForm({ ...form, billing_postal: event.target.value })}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-ink-800 sm:col-span-2">
            <input
              type="checkbox"
              checked={Boolean(form.is_default)}
              onChange={(event) => setForm({ ...form, is_default: event.target.checked })}
            />
            Use as my default card
          </label>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Link to="/account" className="btn-ghost text-sm">Back to account</Link>
            <Button type="submit" isLoading={create.isPending}>Save card</Button>
          </div>
        </form>
      )}
    </div>
  );
}
