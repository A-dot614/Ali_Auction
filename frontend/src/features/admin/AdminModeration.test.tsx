import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adminApi } from '../../services/api/endpoints';
import type { Listing } from '../../types/api';
import { AdminDashboardPage } from './AdminPages';

vi.mock('../../services/api/endpoints', () => ({
  adminApi: { overview: vi.fn(), listings: vi.fn(), moderate: vi.fn() },
}));

const pendingListing = { id: 42, title: 'Vintage camera' } as Listing;

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AdminDashboardPage moderation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(adminApi.overview).mockResolvedValue({
      users: 10,
      sellers: 2,
      listings: 8,
      pending_listings: 1,
      live_auctions: 3,
      orders: 4,
      gmv_minor: 50000,
      open_disputes: 0,
    });
    vi.mocked(adminApi.listings).mockResolvedValue({ data: [pendingListing], meta: {} });
    vi.mocked(adminApi.moderate).mockResolvedValue(pendingListing);
  });

  it('requires an operator reason before confirming a rejection', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Reject' }));

    const confirm = screen.getByRole('button', { name: 'Reject listing' });
    expect(confirm).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Operator reason'), {
      target: { value: '  Prohibited item  ' },
    });
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);

    await waitFor(() =>
      expect(adminApi.moderate).toHaveBeenCalledWith(42, 'reject', 'Prohibited item'),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
