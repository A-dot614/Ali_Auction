import { useState, type FormEvent } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { ListingCard } from '../../components/listing/ListingCard';
import { EmptyState, RequestError } from '../../components/ui/Feedback';
import { GridSkeleton } from '../../components/ui/Skeleton';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { catalogueApi, savedSearchApi } from '../../services/api/endpoints';
import { useAuth } from '../auth/AuthContext';

export function SearchPage() {
  useDocumentTitle('Search auctions');
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const [termOverride, setTermOverride] = useState<string | null>(null);
  const term = termOverride ?? query;
  const category = searchParams.get('category') ?? '';
  const sort = searchParams.get('sort') ?? 'ending_soon';
  const page = Number(searchParams.get('page') ?? '1');
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [savingSearch, setSavingSearch] = useState(false);
  const [searchName, setSearchName] = useState('');

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => catalogueApi.categories(signal),
  });

  const results = useQuery({
    queryKey: ['auctions', 'search', query, category, sort, page],
    queryFn: ({ signal }) =>
      catalogueApi.auctions(
        {
          q: query,
          category,
          sort,
          page,
          per_page: 12,
        },
        signal,
      ),
    refetchInterval: 30_000,
  });

  const saveSearch = useMutation({
    mutationFn: () =>
      savedSearchApi.create({
        name: searchName.trim(),
        query: Object.fromEntries(
          Object.entries({ q: query, category, sort }).filter(([, value]) => Boolean(value)),
        ) as Record<string, string>,
      }),
    onSuccess: () => {
      toast.success('Search saved. Find it under Account → Saved searches.');
      setSavingSearch(false);
      setSearchName('');
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not save this search.'),
  });

  const clearFilters = () => {
    setTermOverride(null);
    setSearchParams(new URLSearchParams());
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);

    if (term.trim()) {
      next.set('q', term.trim());
    } else {
      next.delete('q');
    }

    next.delete('page');
    setSearchParams(next);
    setTermOverride(null);
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }

    next.delete('page');
    setSearchParams(next);
  };

  const activeCategory = categories.data?.find((item) => item.slug === category);

  return (
    <div className="flex flex-col gap-6">
      <section className="page-hero text-cream-50">
      <header className="relative px-6 py-9 sm:px-10">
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
        <div className="relative flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-brass-300">The saleroom</p>
            <h1 className="font-display mt-3 text-4xl leading-tight sm:text-[2.75rem]">
              Browse every lot
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-cream-100/65">
              Filter by department, sort by closing time and follow the lots you love. Prices
              update the moment a bid is accepted.
            </p>
          </div>
          <dl className="flex shrink-0 gap-8 border-t border-white/10 pt-5 sm:border-l sm:border-t-0 sm:pl-8 sm:pt-0">
            <div>
              <dd className="price font-display text-2xl text-cream-50">
                {results.data?.meta.pagination?.total ?? '—'}
              </dd>
              <dt className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-100/40">
                Lots found
              </dt>
            </div>
            <div>
              <dd className="font-display text-2xl text-cream-50">CAD</dd>
              <dt className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-100/40">
                Native checkout
              </dt>
            </div>
          </dl>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="relative m-3 mt-0 flex flex-col gap-2.5 rounded-2xl border border-cream-200 bg-white p-3 shadow-[var(--shadow-card)] sm:m-4 sm:mt-0 sm:flex-row sm:items-center sm:gap-2.5 sm:p-4"
      >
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
          <Input
            aria-label="Search auctions"
            placeholder="Search by title or description…"
            value={term}
            onChange={(event) => setTermOverride(event.target.value)}
            className="flex-1 pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => updateParam('category', event.target.value)}
            className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm text-ink-800 shadow-[var(--shadow-inset)] focus:border-brand-400 focus:outline-none"
          >
            <option value="">All categories</option>
            {categories.data?.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort results"
            value={sort}
            onChange={(event) => updateParam('sort', event.target.value)}
            className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm text-ink-800 shadow-[var(--shadow-inset)] focus:border-brand-400 focus:outline-none"
          >
            <option value="ending_soon">Ending soon</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
          <Button type="submit">Search</Button>
          <Button type="button" variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
          {isAuthenticated && (
            <Button type="button" variant="secondary" onClick={() => setSavingSearch((current) => !current)}>
              Save this search
            </Button>
          )}
        </div>

        {savingSearch && (
          <div className="mt-2 flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Input
              aria-label="Saved search name"
              placeholder="Name this search"
              value={searchName}
              onChange={(event) => setSearchName(event.target.value)}
              className="w-56"
            />
            <Button
              type="button"
              isLoading={saveSearch.isPending}
              disabled={!searchName.trim()}
              onClick={() => saveSearch.mutate()}
            >
              Save
            </Button>
          </div>
        )}
      </form>
      </section>

      {results.isPending && <GridSkeleton count={8} />}
      {results.isError && (
        <RequestError
          error={results.error}
          message="Search failed."
          onRetry={() => void results.refetch()}
        />
      )}
      {categories.isError && (
        <RequestError
          error={categories.error}
          message="Could not load categories."
          onRetry={() => void categories.refetch()}
        />
      )}
      {results.isSuccess && results.data.data.length === 0 && (
        <EmptyState title="No matching auctions">Try a different search term.</EmptyState>
      )}
      {results.isSuccess && results.data.data.length > 0 && (
        <>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-cream-200 pb-3">
            <p className="text-sm text-ink-700/55">
              Sorted by{' '}
              <span className="font-semibold text-ink-900">
                {sort === 'ending_soon'
                  ? 'closing soonest'
                  : sort === 'newest'
                    ? 'newest first'
                    : sort === 'price_asc'
                      ? 'price: low to high'
                      : 'price: high to low'}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {query && <span className="chip">“{query}”</span>}
              {activeCategory && <span className="chip">{activeCategory.name}</span>}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {results.data.data.map((auction) => (
              <ListingCard key={auction.id} auction={auction} />
            ))}
          </div>

          {results.data.meta.pagination && results.data.meta.pagination.last_page > 1 && (
            <div className="mt-2 flex items-center justify-center gap-3">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => updateParam('page', String(page - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-ink-700/60">
                Page {page} of {results.data.meta.pagination.last_page}
              </span>
              <Button
                variant="secondary"
                disabled={page >= results.data.meta.pagination.last_page}
                onClick={() => updateParam('page', String(page + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
