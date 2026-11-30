import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { useToast } from '../../components/ui/Toast';
import { shopApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';
import { useAuth } from '../auth/AuthContext';
import { useCart } from './CartContext';

export function CartPage() {
  usePageMeta({ title: 'Your cart', description: 'Review your collector supplies before checkout.' });

  const cart = useCart();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const checkout = async () => {
    if (!isAuthenticated) {
      navigate('/auth/login');
      return;
    }

    setBusy(true);
    try {
      const result = await shopApi.checkout(
        cart.lines.map((line) => ({ slug: line.slug, quantity: line.quantity })),
      );
      toast.success(
        `${result.items.length} order${result.items.length === 1 ? '' : 's'} confirmed — ${formatMinor(result.total_minor, result.currency)}`,
      );
      cart.clear();
      navigate('/shop');
    } catch {
      toast.error('Checkout failed. Check stock and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="border-b border-cream-200 pb-6">
        <p className="eyebrow text-brass-600">Collector supplies</p>
        <h1 className="font-display mt-2 text-3xl text-ink-900 sm:text-4xl">Your cart</h1>
        <p className="mt-1.5 text-sm text-ink-700/55">
          {cart.count} item{cart.count === 1 ? '' : 's'} · every price in CAD
        </p>
      </header>

      {cart.lines.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cream-300 bg-white/80 p-12 text-center shadow-[var(--shadow-card)]">
          <p className="font-display text-2xl text-ink-900">Nothing here yet</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-700/60">
            Add archival supplies from the shop, or go bid on a live lot.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className="btn-primary">
              Browse supplies
            </Link>
            <Link to="/search" className="btn-outline">
              Live auctions
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <ul className="surface divide-y divide-cream-200 overflow-hidden">
            {cart.lines.map((line) => (
              <li key={line.slug} className="flex gap-4 p-5 transition hover:bg-cream-50/40">
                <Link to={`/shop/${line.slug}`} className="media-frame size-20 shrink-0 rounded-xl">
                  {line.image_url ? (
                    <img src={line.image_url} alt={line.title} className="size-full object-cover" />
                  ) : (
                    <span className="font-display grid size-full place-items-center text-2xl text-brand-300">
                      {line.title.slice(0, 1)}
                    </span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/shop/${line.slug}`}
                    className="font-display text-lg text-ink-900 transition hover:text-brand-800"
                  >
                    {line.title}
                  </Link>
                  <p className="price mt-0.5 text-sm text-ink-700/60">
                    {formatMinor(line.price_minor, line.currency)} each
                  </p>

                  <div className="mt-3 flex items-center gap-3">
                    <label className="sr-only" htmlFor={`qty-${line.slug}`}>
                      Quantity for {line.title}
                    </label>
                    <select
                      id={`qty-${line.slug}`}
                      value={line.quantity}
                      onChange={(event) => cart.setQuantity(line.slug, Number(event.target.value))}
                      className="rounded-xl border border-cream-300 bg-white px-2.5 py-1.5 text-sm text-ink-900 shadow-[var(--shadow-inset)] focus:border-brand-400 focus:outline-none"
                    >
                      {Array.from({ length: Math.max(1, Math.min(5, line.stock)) }, (_, index) => index + 1).map(
                        (value) => (
                          <option key={value} value={value}>
                            Qty {value}
                          </option>
                        ),
                      )}
                    </select>
                    <button
                      type="button"
                      onClick={() => cart.remove(line.slug)}
                      className="text-xs font-semibold text-ink-700/55 transition hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <p className="price font-display text-xl text-ink-900">
                  {formatMinor(line.price_minor * line.quantity, line.currency)}
                </p>
              </li>
            ))}
          </ul>

          <aside className="h-fit overflow-hidden rounded-2xl border border-ink-800 bg-ink-900 p-6 text-cream-50 shadow-[var(--shadow-lift)]">
            <p className="eyebrow text-brass-300">Summary</p>
            <h2 className="font-display mt-1 text-2xl text-cream-50">Order summary</h2>
            <dl className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-cream-100/70">
                <dt>Subtotal</dt>
                <dd className="price font-medium text-cream-50">{formatMinor(cart.subtotalMinor, 'CAD')}</dd>
              </div>
              <div className="flex justify-between text-cream-100/70">
                <dt>Shipping</dt>
                <dd>Tracked, calculated after dispatch</dd>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3.5 text-base font-semibold text-cream-50">
                <dt>Total</dt>
                <dd className="price font-display text-2xl text-brass-300">
                  {formatMinor(cart.subtotalMinor, 'CAD')}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => void checkout()}
              disabled={busy}
              className="btn-gold mt-6 w-full"
            >
              {busy ? 'Placing order…' : isAuthenticated ? 'Checkout' : 'Sign in to checkout'}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-cream-100/50">
              Local demo: orders are confirmed instantly and stock is reserved as you check out.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
