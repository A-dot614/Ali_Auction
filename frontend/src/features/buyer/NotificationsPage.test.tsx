import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { notificationApi } from '../../services/api/endpoints';
import type { NotificationPreferences } from '../../types/api';
import NotificationsPage from './NotificationsPage';

vi.mock('../../services/api/endpoints', () => ({
  notificationApi: {
    list: vi.fn(),
    preferences: vi.fn(),
    updatePreferences: vi.fn(),
    markRead: vi.fn(),
    markAllRead: vi.fn(),
  },
}));

const preferences: NotificationPreferences = {
  email_enabled: true,
  outbid: false,
  auction_result: true,
  auction_extended: true,
  payment: true,
  shipping: true,
  dispute: true,
  marketing: false,
};

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <NotificationsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('NotificationsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(notificationApi.list).mockResolvedValue({ data: [], meta: {} });
    vi.mocked(notificationApi.preferences).mockResolvedValue(preferences);
    vi.mocked(notificationApi.updatePreferences).mockImplementation(async (payload) => ({
      ...preferences,
      ...payload,
    }));
  });

  it('renders the authenticated notification list', async () => {
    renderPage();

    expect(await screen.findByText('No notifications')).toBeInTheDocument();
    expect(notificationApi.list).toHaveBeenCalledWith(20, 1, expect.any(AbortSignal));
  });

  it('requests the next page when the pager is used', async () => {
    vi.mocked(notificationApi.list).mockResolvedValue({
      data: [],
      meta: { pagination: { current_page: 1, last_page: 2, per_page: 20, total: 25 } },
    });

    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));

    await waitFor(() =>
      expect(notificationApi.list).toHaveBeenCalledWith(20, 2, expect.any(AbortSignal)),
    );
  });

  it('saves toggled notification preferences', async () => {
    renderPage();

    const emailToggle = await screen.findByLabelText('Email Enabled');
    expect(emailToggle).toBeChecked();
    fireEvent.click(emailToggle);

    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }));

    await waitFor(() =>
      expect(notificationApi.updatePreferences).toHaveBeenCalledWith(
        expect.objectContaining({ email_enabled: false, outbid: false }),
      ),
    );
  });
});
