import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { isApiClientError } from '../../services/api/client';
import { watchlistApi } from '../../services/api/endpoints';
import { Button } from '../ui/Button';
import { useToast } from '../ui/Toast';

export function WatchlistButton({
  auctionId,
  isAuthenticated = true,
}: {
  auctionId: number;
  isAuthenticated?: boolean;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const watchlist = useQuery({
    queryKey: ['watchlist'],
    queryFn: () => watchlistApi.list(50),
    enabled: isAuthenticated,
  });

  const isSaved = watchlist.data?.data.some((auction) => auction.id === auctionId) ?? false;

  const mutation = useMutation({
    mutationFn: () => (isSaved ? watchlistApi.remove(auctionId) : watchlistApi.add(auctionId)),
    onSuccess: async () => {
      toast.success(isSaved ? 'Removed from your watchlist.' : 'Added to your watchlist.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['watchlist'] }),
        queryClient.invalidateQueries({ queryKey: ['buyer-dashboard'] }),
      ]);
    },
    onError: (error: unknown) => {
      toast.error(
        isApiClientError(error) ? error.message : 'Unable to update your watchlist.',
      );
    },
  });

  if (!isAuthenticated) {
    return (
      <Link
        to="/auth/login"
        className="inline-flex min-h-11 items-center rounded-lg border border-cream-300 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
      >
        Sign in to watch
      </Link>
    );
  }

  return (
    <Button
      type="button"
      variant={isSaved ? 'secondary' : 'primary'}
      aria-pressed={isSaved}
      isLoading={mutation.isPending || (isAuthenticated && watchlist.isPending)}
      onClick={() => mutation.mutate()}
    >
      {isSaved ? '★ In watchlist' : '☆ Add to watchlist'}
    </Button>
  );
}
