import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { EmptyState, RequestError, Spinner } from '../../components/ui/Feedback';
import { PageHeader, SectionCard } from '../../components/dashboard/DashboardUI';
import { savedSearchApi } from '../../services/api/endpoints';

export function SavedSearchesPage() {
  useDocumentTitle('Saved searches');
  const queryClient = useQueryClient();
  const searches = useQuery({ queryKey: ['saved-searches'], queryFn: ({ signal }) => savedSearchApi.list(signal) });

  const remove = useMutation({
    mutationFn: (id: number) => savedSearchApi.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['saved-searches'] });
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Discovery"
        title="Saved searches"
        description="Re-run the searches you care about and keep an eye on new lots."
        actions={<Link to="/search" className="btn-outline">Browse auctions</Link>}
      />

      {searches.isPending && <Spinner label="Loading saved searches" />}
      {searches.isError && (
        <RequestError message="Could not load saved searches." error={searches.error} onRetry={() => void searches.refetch()} />
      )}

      {searches.isSuccess && searches.data.length === 0 && (
        <EmptyState title="No saved searches yet">
          <p className="text-sm text-ink-700/55">
            Search for something you love, then choose “Save this search” to keep it here.
          </p>
        </EmptyState>
      )}

      {searches.isSuccess && searches.data.length > 0 && (
        <SectionCard title="Your searches">
          <ul className="divide-y divide-cream-200">
            {searches.data.map((search) => {
              const params = new URLSearchParams(search.query);
              return (
                <li key={search.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink-900">{search.name}</p>
                    <p className="mt-0.5 truncate text-xs text-ink-700/50">
                      {search.query.q ? `“${search.query.q}”` : 'All lots'}
                      {search.query.category ? ` · ${search.query.category}` : ''}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link to={`/search?${params.toString()}`} className="btn-ghost text-xs">Run search</Link>
                    <button type="button" className="btn-ghost text-xs text-red-700" onClick={() => remove.mutate(search.id)}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}
