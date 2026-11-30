import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { MyBid } from '../../types/api';
import { accountApi } from '../../services/api/endpoints';
import { MyBidsPage } from './BuyerPages';

vi.mock('../../services/api/endpoints', () => ({
  accountApi: { myBids: vi.fn() },
  ordersApi: { list: vi.fn(), get: vi.fn(), checkout: vi.fn() },
}));

const bid: MyBid = {
  id: 12,
  amount_minor: 12345,
  currency: 'CAD',
  bid_type: 'proxy',
  accepted_at: '2026-11-21T12:00:00Z',
  auction_id: 7,
  auction_status: 'active',
  listing_title: 'Vintage camera',
  listing_slug: 'vintage-camera',
  is_leading: true,
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <MyBidsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('MyBidsPage', () => {
  beforeEach(() => {
    vi.mocked(accountApi.myBids).mockResolvedValue({
      data: [bid],
      meta: {},
    });
  });

  it('renders bids from the authenticated /me/bids endpoint', async () => {
    renderPage();

    expect(await screen.findByText('Vintage camera')).toBeInTheDocument();
    expect(screen.getByText(/Automatic maximum/)).toBeInTheDocument();
    expect(screen.getByText(/123\.45/)).toBeInTheDocument();
    expect(accountApi.myBids).toHaveBeenCalledWith(50);
  });

  it('shows an empty state when the user has not bid', async () => {
    vi.mocked(accountApi.myBids).mockResolvedValue({ data: [], meta: {} });
    renderPage();

    expect(await screen.findByText('No bids yet')).toBeInTheDocument();
  });
});
