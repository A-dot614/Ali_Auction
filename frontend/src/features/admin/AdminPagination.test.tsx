import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminAuditPage, AdminDisputesPage } from './AdminPages';

const apiMocks = vi.hoisted(() => ({ auditLogs: vi.fn(), disputes: vi.fn() }));

vi.mock('../../services/api/endpoints', () => ({ adminApi: apiMocks }));

function renderPage(element: ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      {element}
    </QueryClientProvider>,
  );
}

describe('admin pagination', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.auditLogs.mockResolvedValue({
      data: [],
      meta: { pagination: { current_page: 1, last_page: 2, per_page: 20, total: 21 } },
    });
    apiMocks.disputes.mockResolvedValue({
      data: [],
      meta: { pagination: { current_page: 1, last_page: 2, per_page: 20, total: 21 } },
    });
  });

  it('passes the page parameter to the audit endpoint', async () => {
    renderPage(<AdminAuditPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));

    await waitFor(() =>
      expect(apiMocks.auditLogs).toHaveBeenCalledWith(
        { page: 2, per_page: 20 },
        expect.any(AbortSignal),
      ),
    );
  });

  it('passes the page parameter to the disputes endpoint', async () => {
    renderPage(<AdminDisputesPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));

    await waitFor(() =>
      expect(apiMocks.disputes).toHaveBeenCalledWith(
        { page: 2, per_page: 20 },
        expect.any(AbortSignal),
      ),
    );
  });
});
