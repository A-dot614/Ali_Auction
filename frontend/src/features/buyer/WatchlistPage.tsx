import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { ListingCard } from '../../components/listing/ListingCard';
import { PageHeader } from '../../components/dashboard/DashboardUI';
import { Button } from '../../components/ui/Button';
import { EmptyState, RequestError } from '../../components/ui/Feedback';
import { GridSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { watchlistApi } from '../../services/api/endpoints';

export default function WatchlistPage() {
  usePageMeta({
    title: 'Watchlist',
    description: 'Auctions you are watching on AliAuction.ca.',
    path: '/buyer/watchlist',
  });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const perPage = 12;

  const watchlist = useQuery({
    queryKey: ['watchlist', page],
    queryFn: () => watchlistApi.list(perPage),
  });

  const remove = useMutation({
    mutationFn: (auctionId: number) => watchlistApi.remove(auctionId),
    onSuccess: async () => {
      toast.success('Auction removed from your watchlist.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
        queryClient.invalidateQueries({ queryKey: ['buyer-dashboard'] }),
      ]);
    },
    onError: (error: unknown) => {
      toast.error(isApiClientError(error) ? error.message : 'Unable to remove this auction.');
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Saved lots"
        title="Watchlist"
        description="Auctions you are following — track bids and closing times at a glance."
        actions={
          <Link to="/search" className="btn-outline">
            Explore auctions
          </Link>
        }
      />

      {watchlist.isPending && <GridSkeleton count={4} />}
      {watchlist.isError && (
        <RequestError
          error={watchlist.error}
          message="Could not load your watchlist."
          onRetry={() => void watchlist.refetch()}
        />
      )}
      {watchlist.isSuccess && watchlist.data.data.length === 0 && (
        <EmptyState title="Your watchlist is empty">
          Add an auction from its listing page to follow it here.
        </EmptyState>
      )}
      {watchlist.isSuccess && watchlist.data.data.length > 0 && (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {watchlist.data.data.map((auction) => (
              <div key={auction.id} className="flex flex-col gap-2">
                <ListingCard auction={auction} />
                <Button
                  type="button"
                  variant="secondary"
                  isLoading={remove.isPending && remove.variables === auction.id}
                  onClick={() => remove.mutate(auction.id)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
          {watchlist.data.meta.pagination && watchlist.data.meta.pagination.last_page > 1 && (
            <div className="flex justify-center gap-3">
              <Button
                type="button"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <span className="self-center text-sm text-ink-700/70">
                Page {page} of {watchlist.data.meta.pagination.last_page}
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={page >= watchlist.data.meta.pagination.last_page}
                onClick={() => setPage((current) => current + 1)}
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
