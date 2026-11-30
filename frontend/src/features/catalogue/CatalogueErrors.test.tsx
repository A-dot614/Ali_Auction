import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Auction, Listing } from '../../types/api';
import { HomePage } from './HomePage';
import { ListingDetailPage } from './ListingDetailPage';
import { SearchPage } from './SearchPage';

const apiMocks = vi.hoisted(() => ({
  categories: vi.fn(),
  auctions: vi.fn(),
  listing: vi.fn(),
  auction: vi.fn(),
  bids: vi.fn(),
}));

vi.mock('../../services/api/endpoints', () => ({
  catalogueApi: apiMocks,
}));

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: null }),
}));

const auction = {
  id: 5,
  status: 'live',
  currency: 'CAD',
  starting_price_minor: 1000,
  current_price_minor: 1000,
  minimum_next_bid_minor: 1100,
  has_reserve: false,
  reserve_met: false,
  starts_at: '2026-01-01T00:00:00Z',
  ends_at: '2030-01-01T00:00:00Z',
  closed_at: null,
  bid_count: 0,
  winning_bid_id: null,
  is_open: true,
  server_time: '2026-01-01T00:00:00Z',
} as Auction;

const listing = {
  id: 1,
  title: 'Vintage camera',
  slug: 'vintage-camera',
  description: 'A camera',
  condition: 'good',
  status: 'published',
  currency: 'CAD',
  location_city: null,
  location_province: null,
  shipping_available: false,
  pickup_available: true,
  shipping_cost_minor: 0,
  published_at: null,
  created_at: '2026-01-01T00:00:00Z',
  images: [],
  auction,
} as Listing;

function renderPage(element: React.ReactNode, initialEntry = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        {element}
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('catalogue error states', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.categories.mockRejectedValue(new Error('offline'));
    apiMocks.auctions.mockRejectedValue(new Error('offline'));
    apiMocks.listing.mockResolvedValue(listing);
    apiMocks.auction.mockRejectedValue(new Error('offline'));
    apiMocks.bids.mockRejectedValue(new Error('offline'));
  });

  it('shows auction and category errors on the home page', async () => {
    renderPage(<HomePage />);

    expect(await screen.findByText('Could not load live auctions.')).toBeInTheDocument();
    expect(screen.getByText('Could not load categories.')).toBeInTheDocument();
  });

  it('shows category errors on the search page', async () => {
    apiMocks.auctions.mockResolvedValue({ data: [], meta: {} });
    renderPage(<SearchPage />, '/search');

    expect(await screen.findByText('Could not load categories.')).toBeInTheDocument();
  });

  it('shows auction and bid errors on the listing detail page', async () => {
    renderPage(<ListingDetailPage />, '/listings/vintage-camera');

    expect(await screen.findByText('Could not load auction details.')).toBeInTheDocument();
    expect(screen.getByText('Could not load bids.')).toBeInTheDocument();
  });
});
