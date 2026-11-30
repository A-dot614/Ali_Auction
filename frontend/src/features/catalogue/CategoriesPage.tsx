import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { RequestError, Spinner } from '../../components/ui/Feedback';
import { catalogueApi } from '../../services/api/endpoints';
import { CategoryArt } from './landingArt';

export function CategoriesPage() {
  usePageMeta({ title: 'Browse categories', description: 'Every category on AliAuction.ca, from coins to cameras.' });

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => catalogueApi.categories(signal),
  });

  return (
    <div className="flex flex-col gap-8">
      <header className="page-hero px-6 py-9 text-cream-50 sm:px-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brass-500/20 blur-[100px]"
        />
        <p className="eyebrow text-brass-300">Departments</p>
        <h1 className="font-display mt-3 text-4xl leading-tight sm:text-[2.75rem]">
          Shop by category
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-cream-100/65">
          Twelve collecting worlds, one Canadian checkout. Pick a department to see every live lot,
          sorted by what is closing next.
        </p>
      </header>

      {categories.isPending && <Spinner label="Loading categories" />}
      {categories.isError && (
        <RequestError
          error={categories.error}
          message="Could not load categories."
          onRetry={() => void categories.refetch()}
        />
      )}

      {categories.data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.data.map((category) => (
            <Link
              key={category.id}
              to={`/search?category=${encodeURIComponent(category.slug)}`}
              className="group surface surface-hover flex items-center gap-4 p-4"
            >
              <span
                aria-hidden="true"
                className="media-frame block size-16 shrink-0 overflow-hidden rounded-xl border border-cream-200"
              >
                <CategoryArt slug={category.slug} label={category.name} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-display block truncate text-xl text-ink-900 transition group-hover:text-brand-800">
                  {category.name}
                </span>
                <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brass-600">
                  View live lots
                  <span aria-hidden="true" className="transition group-hover:translate-x-0.5">→</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
