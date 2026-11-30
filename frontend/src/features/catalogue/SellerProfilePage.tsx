import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { ErrorMessage, Spinner } from '../../components/ui/Feedback';
import { catalogueApi, feedbackApi } from '../../services/api/endpoints';

export function SellerProfilePage() {
  const { storeSlug = '' } = useParams();
  const seller = useQuery({
    queryKey: ['seller', storeSlug],
    queryFn: () => catalogueApi.seller(storeSlug),
  });

  const feedback = useQuery({
    queryKey: ['seller-feedback', storeSlug],
    queryFn: ({ signal }) => feedbackApi.forSeller(storeSlug, signal),
  });

  useDocumentTitle(seller.data?.store_name ?? 'Seller');

  if (seller.isPending) {
    return <Spinner label="Loading seller profile" />;
  }

  if (seller.isError) {
    return (
      <div className="mx-auto max-w-2xl">
        <ErrorMessage message="Seller profile not found." />
      </div>
    );
  }

  const profile = seller.data;
  const location = [profile.location_city, profile.location_province].filter(Boolean).join(', ');

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link to="/search" className="text-sm font-medium text-brand-700 hover:underline">
        ← Back to auctions
      </Link>

      <div className="surface overflow-hidden">
        <div className="relative bg-ink-900 px-6 py-8 text-cream-50 sm:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display inline-flex size-16 items-center justify-center rounded-2xl bg-brass-400 text-2xl font-bold text-ink-900">
              {profile.store_name.slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="eyebrow text-brass-300">Canadian seller store</p>
              <h1 className="font-display mt-1 text-3xl leading-tight text-cream-50">
                {profile.store_name}
              </h1>
              {profile.display_name && (
                <p className="mt-1 text-sm text-cream-100/65">Operated by {profile.display_name}</p>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {profile.description ? (
            <p className="whitespace-pre-wrap text-[15px] leading-7 text-ink-800/80">
              {profile.description}
            </p>
          ) : (
            <p className="text-sm text-ink-700/55">This seller has not added a store biography yet.</p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-cream-200 pt-5">
            <div className="flex flex-wrap items-center gap-3 text-sm text-ink-700/70">
              {location && <span className="chip">{location}</span>}
              <span className="chip">CAD native checkout</span>
              {feedback.data && feedback.data.count > 0 && (
                <span className="chip">
                  ★ {feedback.data.average.toFixed(1)} · {feedback.data.count} reviews
                </span>
              )}
            </div>
            <Link to="/search" className="btn-primary">
              Browse live lots →
            </Link>
          </div>
        </div>
      </div>

      <section className="surface p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-ink-900">Seller feedback</h2>
            <p className="mt-1 text-sm text-ink-700/55">Ratings left by buyers after a completed purchase.</p>
          </div>
          {feedback.data && feedback.data.count > 0 && (
            <p className="font-display text-3xl text-ink-900">
              {feedback.data.average.toFixed(1)} <span className="text-base text-ink-700/45">/ 5</span>
            </p>
          )}
        </div>

        {feedback.isPending && <p className="mt-4 text-sm text-ink-700/55">Loading feedback…</p>}
        {feedback.isSuccess && feedback.data.items.length === 0 && (
          <p className="mt-4 text-sm text-ink-700/55">No feedback yet. Buyers can rate this seller after payment.</p>
        )}
        {feedback.isSuccess && feedback.data.items.length > 0 && (
          <ul className="mt-4 divide-y divide-cream-200">
            {feedback.data.items.map((item) => (
              <li key={item.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-ink-900">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</p>
                  <p className="text-[11px] text-ink-700/45">
                    {item.created_at ? new Date(item.created_at).toLocaleDateString('en-CA') : ''}
                  </p>
                </div>
                {item.comment && <p className="mt-1 text-sm text-ink-800/75">“{item.comment}”</p>}
                <p className="mt-1 text-xs text-ink-700/45">— {item.buyer ?? 'Verified buyer'}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
