import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isApiClientError, newIdempotencyKey } from '../../services/api/client';
import { biddingApi } from '../../services/api/endpoints';
import type { Auction } from '../../types/api';
import { Button } from '../ui/Button';
import { Field, Input } from '../ui/Field';

type BidMode = 'manual' | 'proxy';

export function BidForm({ auction }: { auction: Auction }) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<BidMode>('manual');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const minimumDollars = auction.minimum_next_bid_minor / 100;

  const mutation = useMutation({
    mutationFn: () => {
      const value = Number(amount);
      const amountMinor = Math.round(value * 100);

      return mode === 'proxy'
        ? biddingApi.placeProxyBid(auction.id, {
            maximum_minor: amountMinor,
            currency: auction.currency,
            idempotency_key: newIdempotencyKey('proxy-bid'),
          })
        : biddingApi.placeBid(auction.id, {
            amount_minor: amountMinor,
            currency: auction.currency,
            idempotency_key: newIdempotencyKey('bid'),
          });
    },
    onSuccess: async () => {
      setAmount('');
      setError(null);
      setSuccess(
        mode === 'proxy'
          ? 'Your confidential maximum was accepted.'
          : 'Your bid was accepted.',
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['auction', auction.id] }),
        queryClient.invalidateQueries({ queryKey: ['bids', auction.id] }),
        queryClient.invalidateQueries({ queryKey: ['my-bids'] }),
      ]);
    },
    onError: (mutationError: unknown) => {
      setSuccess(null);
      setError(
        isApiClientError(mutationError)
          ? mutationError.message
          : 'Unable to place your bid.',
      );
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const value = Number(amount);

    if (!Number.isFinite(value) || value < minimumDollars) {
      setError(`Enter at least ${minimumDollars.toFixed(2)} ${auction.currency}.`);
      return;
    }

    mutation.mutate();
  };

  if (!auction.is_open) {
    return <p className="text-sm text-ink-700/55">Bidding is closed for this auction.</p>;
  }

  const label =
    mode === 'proxy'
      ? `Your maximum (${auction.currency})`
      : `Your bid (${auction.currency})`;

  const quickAmounts = [minimumDollars, minimumDollars + 10, minimumDollars + 25, minimumDollars + 50];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg text-ink-900">Place a bid</h3>
        <span className="price text-xs font-semibold text-ink-700/60">
          Min {minimumDollars.toFixed(2)} {auction.currency}
        </span>
      </div>

      <fieldset className="grid grid-cols-2 gap-1.5 rounded-xl border border-cream-200 bg-cream-50 p-1">
        <legend className="sr-only">Bid type</legend>
        <label
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
            mode === 'manual'
              ? 'bg-ink-900 text-cream-50 shadow-xs'
              : 'text-ink-700/70 hover:text-ink-900'
          }`}
        >
          <input
            type="radio"
            name="bid_type"
            value="manual"
            className="sr-only"
            checked={mode === 'manual'}
            onChange={() => {
              setMode('manual');
              setError(null);
              setSuccess(null);
            }}
          />
          Standard bid
        </label>
        <label
          className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
            mode === 'proxy'
              ? 'bg-ink-900 text-cream-50 shadow-xs'
              : 'text-ink-700/70 hover:text-ink-900'
          }`}
        >
          <input
            type="radio"
            name="bid_type"
            value="proxy"
            className="sr-only"
            checked={mode === 'proxy'}
            onChange={() => {
              setMode('proxy');
              setError(null);
              setSuccess(null);
            }}
          />
          Automatic maximum
        </label>
      </fieldset>

      {mode === 'proxy' && (
        <p className="rounded-xl border border-brass-200 bg-brass-50 p-3 text-xs leading-relaxed text-brass-700">
          Your maximum stays confidential. We bid only as much as needed to keep you in the lead,
          never above this amount. Availability depends on marketplace rules being enabled.
        </p>
      )}

      <div className="flex flex-wrap gap-1.5" aria-label="Quick bid amounts">
        {quickAmounts.map((quick, index) => (
          <button
            key={quick}
            type="button"
            onClick={() => {
              setAmount(quick.toFixed(2));
              setError(null);
            }}
            className="price rounded-full border border-cream-300 bg-cream-50 px-2.5 py-1 text-[11px] font-semibold text-ink-800 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-800"
          >
            {index === 0 ? `Min $${quick.toFixed(0)}` : `$${quick.toFixed(0)}`}
          </button>
        ))}
      </div>

      <Field label={label} name="amount" error={error ?? undefined}>
        <Input
          id="amount"
          name="amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min={minimumDollars}
          placeholder={minimumDollars.toFixed(2)}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          invalid={Boolean(error)}
          required
        />
      </Field>

      <Button type="submit" isLoading={mutation.isPending} className="w-full">
        {mode === 'proxy' ? 'Set maximum' : 'Submit bid'}
      </Button>

      {success && (
        <p
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"
          role="status"
        >
          {success}
        </p>
      )}
    </form>
  );
}
