import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { accountApi } from '../../services/api/endpoints';
import BuyerDashboardPage from './BuyerDashboardPage';

vi.mock('../../services/api/endpoints', () => ({
  accountApi: { dashboard: vi.fn() },
}));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BuyerDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('BuyerDashboardPage', () => {
  beforeEach(() => {
    vi.mocked(accountApi.dashboard).mockResolvedValue({
      active_bids: 3,
      leading_bids: 2,
      won_auctions: 1,
      orders_total: 4,
      orders_awaiting_payment: 1,
      unread_notifications: 5,
      watchlist_count: 6,
    });
  });

  it('shows live account counts and links to the matching buyer pages', async () => {
    renderPage();

    expect(await screen.findAllByText('3')).toHaveLength(2);
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getAllByText('1')).toHaveLength(2);
    expect(screen.getByRole('link', { name: /Watchlist/ })).toHaveAttribute(
      'href',
      '/buyer/watchlist',
    );
    expect(screen.getByRole('link', { name: /Watchlist/ })).toHaveTextContent('6');
    expect(screen.getByRole('link', { name: /Notifications/ })).toHaveAttribute(
      'href',
      '/notifications',
    );
    expect(accountApi.dashboard).toHaveBeenCalledOnce();
  });
});
