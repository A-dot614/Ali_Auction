import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { RequestError, Spinner } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { shopApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';
import { useAuth } from '../auth/AuthContext';
import { useCart } from './CartContext';

function Stars({ rating, count }: { rating: number; count?: number }) {
  const rounded = Math.round(rating);

  return (
    <span className="inline-flex items-center gap-1.5 text-xs" aria-label={`${rating} out of 5 stars`}>
      <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-brass-500">
        {Array.from({ length: 5 }, (_, index) => (
          <svg
            key={index}
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`size-3.5 ${index < rounded ? 'text-brass-400' : 'text-cream-300'}`}
          >
            <path d="m10 2.2 2.3 4.7 5.2.8-3.8 3.6.9 5.2L10 14l-4.6 2.5.9-5.2-3.8-3.6 5.2-.8L10 2.2Z" />
          </svg>
        ))}
      </span>
      <span className="font-semibold text-ink-800">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
      {count !== undefined && count > 0 && <span className="text-ink-700/45">({count})</span>}
    </span>
  );
}

export function ShopPage() {
  usePageMeta({
    title: 'Shop collector supplies',
    description: 'Archival supplies, frames and shipping kits for Canadian collectors.',
  });

  const [category, setCategory] = useState('');
  const [term, setTerm] = useState('');
  const [sort, setSort] = useState('title');

  const products = useQuery({
    queryKey: ['shop', category, sort],
    queryFn: ({ signal }) =>
      shopApi.products({ ...(category ? { category } : {}), ...(sort ? { sort } : {}) }, signal),
  });

  const filtered = (products.data?.data ?? []).filter((product) =>
    term.trim()
      ? `${product.title} ${product.description}`.toLowerCase().includes(term.trim().toLowerCase())
      : true,
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="page-hero px-6 py-9 text-cream-50 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brass-500/20 blur-[100px]"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-brass-300">Collector supply room</p>
            <h1 className="font-display mt-3 text-4xl leading-tight sm:text-[2.75rem]">
              Archival supplies, shipped from Canada
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-cream-100/65">
              Archival capsules, museum glass, sleeves and shipping kits — the same supplies our
              sellers use, priced in CAD with tracked delivery.
            </p>
          </div>
          <dl className="flex shrink-0 gap-8 border-t border-white/10 pt-5 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
            <div>
              <dd className="price font-display text-2xl text-cream-50">
                {products.data?.data.length ?? '—'}
              </dd>
              <dt className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-100/40">
                Supplies
              </dt>
            </div>
            <div>
              <dd className="font-display text-2xl text-cream-50">CAD</dd>
              <dt className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-100/40">
                Tracked post
              </dt>
            </div>
          </dl>
        </div>
      </header>

      <div className="surface relative -mt-10 flex flex-col gap-2.5 p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-700/40"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="m13.5 13.5 3.5 3.5" />
          </svg>
          <label className="sr-only" htmlFor="shop-search">
            Search supplies
          </label>
          <input
            id="shop-search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search archival capsules, frames, sleeves…"
            className="min-h-11 w-full rounded-xl border border-cream-300 bg-white pl-10 pr-3 text-sm text-ink-900 shadow-[var(--shadow-inset)] outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <label className="sr-only" htmlFor="shop-sort">
          Sort
        </label>
        <select
          id="shop-sort"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm text-ink-800 shadow-[var(--shadow-inset)] focus:border-brand-400 focus:outline-none"
        >
          <option value="title">Sort: A–Z</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="newest">Newest</option>
          <option value="discount">Biggest discount</option>
        </select>
      </div>

      {products.data?.meta.categories && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              category === ''
                ? 'border-brand-700 bg-brand-700 text-cream-50'
                : 'border-cream-300 bg-white text-ink-800 hover:border-brand-300 hover:text-brand-800'
            }`}
          >
            All supplies
          </button>
          {products.data.meta.categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                category === item
                  ? 'border-brand-700 bg-brand-700 text-cream-50'
                  : 'border-cream-300 bg-white text-ink-800 hover:border-brand-300 hover:text-brand-800'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {products.isPending && <Spinner label="Loading supplies" />}
      {products.isError && (
        <RequestError
          error={products.error}
          message="Could not load the shop."
          onRetry={() => void products.refetch()}
        />
      )}

      {products.isSuccess && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((product) => (
            <Link
              key={product.id}
              to={`/shop/${product.slug}`}
              className="group surface surface-hover relative flex flex-col overflow-hidden"
            >
              {product.discount_percent > 0 && (
                <span className="chip-gold absolute left-3 top-3 z-10 shadow-xs">
                  -{product.discount_percent}%
                </span>
              )}
              <div className="media-frame aspect-square">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.title}
                    loading="lazy"
                    className="size-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="font-display grid size-full place-items-center bg-gradient-to-br from-cream-100 to-cream-200 text-4xl text-brand-300">
                    {product.title.slice(0, 1)}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-600">
                  {product.category}
                </p>
                <h2 className="font-display text-[17px] leading-snug text-ink-900 transition group-hover:text-brand-800">
                  {product.title}
                </h2>
                <Stars rating={product.rating.average} count={product.rating.count} />
                <div className="mt-auto flex items-baseline justify-between gap-2 border-t border-cream-200 pt-3">
                  <p className="flex items-baseline gap-2">
                    <span className="price font-display text-xl text-ink-900">
                      {formatMinor(product.price_minor, product.currency)}
                    </span>
                    {product.compare_at_minor && (
                      <span className="price text-xs text-ink-700/40 line-through">
                        {formatMinor(product.compare_at_minor, product.currency)}
                      </span>
                    )}
                  </p>
                  {!product.in_stock && (
                    <span className="text-[11px] font-semibold text-red-600">Out of stock</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-cream-300 bg-white/80 p-10 text-center text-sm text-ink-700/60">
              No supplies match “{term}”.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function ProductPage() {
  const { slug = '' } = useParams();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [reviewBody, setReviewBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const product = useQuery({
    queryKey: ['shop', 'product', slug],
    queryFn: ({ signal }) => shopApi.product(slug, signal),
  });

  const reviews = useQuery({
    queryKey: ['shop', 'reviews', slug],
    queryFn: ({ signal }) => shopApi.reviews(slug, signal),
  });

  usePageMeta({
    title: product.data?.title ?? 'Product',
    description: product.data?.description,
  });

  if (product.isPending) {
    return <Spinner label="Loading product" />;
  }

  if (product.isError || !product.data) {
    return (
      <RequestError
        error={product.error}
        message="This product is not available."
        onRetry={() => void product.refetch()}
      />
    );
  }

  const item = product.data;

  const addToCart = () => {
    cart.add(
      {
        slug: item.slug,
        title: item.title,
        price_minor: item.price_minor,
        compare_at_minor: item.compare_at_minor,
        currency: item.currency,
        image_url: item.image_url,
        stock: item.stock,
      },
      quantity,
    );
    toast.success(`${item.title} added to your cart.`);
  };

  const submitReview = async () => {
    if (!isAuthenticated) {
      toast.error('Sign in to write a review.');
      return;
    }

    setSubmitting(true);
    try {
      await shopApi.addReview(slug, { rating, body: reviewBody });
      setReviewBody('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['shop', 'reviews', slug] }),
        queryClient.invalidateQueries({ queryKey: ['shop', 'product', slug] }),
      ]);
      toast.success('Thanks — your review is published.');
    } catch {
      toast.error('Could not save the review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white">
          {item.image_url ? (
            <img src={item.image_url} alt={item.title} className="w-full object-cover" />
          ) : (
            <div className="font-display grid aspect-square place-items-center text-6xl text-brand-300">
              {item.title.slice(0, 1)}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
            {item.category}
          </p>
          <h1 className="font-display mt-2 text-3xl leading-tight text-ink-900">{item.title}</h1>
          <div className="mt-2">
            <Stars rating={item.rating.average} count={item.rating.count} />
          </div>

          <p className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-ink-900">
              {formatMinor(item.price_minor, item.currency)}
            </span>
            {item.compare_at_minor && (
              <span className="text-lg text-ink-700/40 line-through">
                {formatMinor(item.compare_at_minor, item.currency)}
              </span>
            )}
            {item.discount_percent > 0 && (
              <span className="rounded-full bg-brass-50 px-2 py-0.5 text-xs font-semibold text-brass-700">
                Save {item.discount_percent}%
              </span>
            )}
          </p>
          <p className="mt-4 leading-relaxed text-ink-700/70">{item.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="surface p-3">
              <dt className="text-ink-700/55">Availability</dt>
              <dd className="font-medium text-ink-900">
                {item.in_stock ? `${item.stock} in stock` : 'Out of stock'}
              </dd>
            </div>
            <div className="surface p-3">
              <dt className="text-ink-700/55">Shipping</dt>
              <dd className="font-medium text-ink-900">Tracked, 2–4 days</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap items-end gap-3">
            <label className="text-sm font-medium text-ink-800">
              Quantity
              <select
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                className="mt-1 block w-24 rounded-lg border border-cream-300 bg-white px-3 py-2 text-sm"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={addToCart}
              disabled={!item.in_stock}
              className="inline-flex min-h-11 items-center rounded-lg bg-brand-800 px-6 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-50"
            >
              Add to cart
            </button>
            <Link
              to="/cart"
              className="inline-flex min-h-11 items-center rounded-lg border border-cream-300 px-5 text-sm font-semibold text-ink-800 hover:bg-cream-100"
            >
              View cart ({cart.count})
            </Link>
          </div>

          <p className="mt-4 text-xs text-ink-700/55">
            Local demo checkout: orders are confirmed instantly and stock is reserved at checkout.
          </p>
        </div>
      </div>

      <section aria-labelledby="reviews-heading">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-cream-200 pb-3">
          <h2 id="reviews-heading" className="font-display text-2xl text-ink-900">
            Customer reviews
          </h2>
          <Stars rating={item.rating.average} count={item.rating.count} />
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <ul className="space-y-4">
            {reviews.data?.data.length === 0 && (
              <li className="text-sm text-ink-700/55">No reviews yet — be the first.</li>
            )}
            {reviews.data?.data.map((review) => (
              <li key={review.id} className="surface p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-ink-900">{review.author}</p>
                  <Stars rating={review.rating} />
                </div>
                {review.title && <p className="mt-1 font-semibold text-ink-900">{review.title}</p>}
                <p className="mt-1 text-sm leading-relaxed text-ink-700/70">{review.body}</p>
              </li>
            ))}
          </ul>

          <form
            className="h-fit surface p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submitReview();
            }}
          >
            <h3 className="font-display text-lg text-ink-900">Write a review</h3>
            <label className="mt-3 block text-sm font-medium text-ink-800">
              Rating
              <select
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
                className="mt-1 block w-full rounded-lg border border-cream-300 bg-white px-3 py-2 text-sm"
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} star{value === 1 ? '' : 's'}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-3 block text-sm font-medium text-ink-800">
              Your review
              <textarea
                required
                minLength={10}
                rows={4}
                value={reviewBody}
                onChange={(event) => setReviewBody(event.target.value)}
                className="mt-1 w-full rounded-lg border border-cream-300 px-3 py-2 text-sm outline-none focus:border-brand-500"
                placeholder="How did it arrive? Would you buy it again?"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-brand-800 px-5 text-sm font-semibold text-white hover:bg-brand-900 disabled:opacity-60"
            >
              {submitting ? 'Publishing…' : isAuthenticated ? 'Publish review' : 'Sign in to review'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
