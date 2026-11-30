import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../components/ui/Toast';
import type { User } from '../../types/api';
import { AccountPage } from './AccountPage';

const apiMocks = vi.hoisted(() => ({
  me: vi.fn(),
  resendVerification: vi.fn(),
}));

vi.mock('../../services/api/endpoints', () => ({
  accountApi: { me: apiMocks.me },
  authApi: { resendVerification: apiMocks.resendVerification },
}));

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: null }),
}));

const unverifiedUser = {
  id: 1,
  name: 'Test User',
  email: 'user@example.test',
  status: 'pending_verification',
  email_verified_at: null,
  created_at: '2026-01-01T00:00:00Z',
} as User;

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <MemoryRouter>
          <AccountPage />
        </MemoryRouter>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('AccountPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.me.mockResolvedValue(unverifiedUser);
    apiMocks.resendVerification.mockResolvedValue(undefined);
  });

  it('offers a resend action to unverified users and calls the API', async () => {
    renderPage();

    const resend = await screen.findByRole('button', { name: 'Resend verification' });
    fireEvent.click(resend);

    await waitFor(() => expect(apiMocks.resendVerification).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('status')).toHaveTextContent('Verification request received.');
  });

  it('does not offer resend to verified users', async () => {
    apiMocks.me.mockResolvedValue({ ...unverifiedUser, email_verified_at: '2026-01-01T00:00:00Z' });
    renderPage();

    expect(await screen.findByText('Verified')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Resend verification' })).not.toBeInTheDocument();
  });
});
