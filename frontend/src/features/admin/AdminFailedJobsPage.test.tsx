import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminFailedJobsPage from './AdminFailedJobsPage';

const apiMocks = vi.hoisted(() => ({ failedJobs: vi.fn() }));

vi.mock('../../services/api/endpoints', () => ({ adminApi: apiMocks }));

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <AdminFailedJobsPage />
    </QueryClientProvider>,
  );
}

describe('AdminFailedJobsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.failedJobs.mockResolvedValue({
      data: [
        {
          id: 1,
          queue: 'default',
          exception:
            'RuntimeException: failed for alice@example.com in /srv/app/Http/Controllers/Auth.php token=abcdef123456789abcdef',
          failed_at: '2026-01-01T00:00:00Z',
        },
      ],
      meta: {},
    });
  });

  it('shows a hidden-details summary instead of the raw exception', async () => {
    const { container } = renderPage();

    const summary = await screen.findByText(/Exception details are hidden/);
    expect(summary).toBeInTheDocument();
    expect(container.textContent).not.toContain('alice@example.com');
    expect(container.textContent).not.toContain('/srv/app');
    expect(container.textContent).not.toContain('token=abcdef123456789abcdef');
  });
});
