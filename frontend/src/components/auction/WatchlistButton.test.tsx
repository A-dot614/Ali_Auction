import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { watchlistApi } from '../../services/api/endpoints';
import type { Auction } from '../../types/api';
import { WatchlistButton } from './WatchlistButton';

vi.mock('../../services/api/endpoints', () => ({
  watchlistApi: { list: vi.fn(), add: vi.fn(), remove: vi.fn() },
}));

const savedAuction = { id: 5 } as Auction;

function renderButton(isAuthenticated = true) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <WatchlistButton auctionId={5} isAuthenticated={isAuthenticated} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('WatchlistButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(watchlistApi.list).mockResolvedValue({ data: [], meta: {} });
    vi.mocked(watchlistApi.add).mockResolvedValue();
    vi.mocked(watchlistApi.remove).mockResolvedValue();
  });

  it('asks unauthenticated visitors to sign in without loading a watchlist', () => {
    renderButton(false);

    expect(screen.getByRole('link', { name: 'Sign in to watch' })).toHaveAttribute(
      'href',
      '/auth/login',
    );
    expect(watchlistApi.list).not.toHaveBeenCalled();
  });

  it('saves an auction that is not in the watchlist', async () => {
    renderButton();

    const button = await screen.findByRole('button', { name: '☆ Add to watchlist' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(button).toBeEnabled());

    fireEvent.click(button);

    await waitFor(() => expect(watchlistApi.add).toHaveBeenCalledWith(5));
    expect(watchlistApi.remove).not.toHaveBeenCalled();
  });

  it('removes an auction that is already in the watchlist', async () => {
    vi.mocked(watchlistApi.list).mockResolvedValue({ data: [savedAuction], meta: {} });
    renderButton();

    const button = await screen.findByRole('button', { name: '★ In watchlist' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(button).toBeEnabled());

    fireEvent.click(button);

    await waitFor(() => expect(watchlistApi.remove).toHaveBeenCalledWith(5));
    expect(watchlistApi.add).not.toHaveBeenCalled();
  });
});
