import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../components/ui/Toast';
import { UNAUTHORIZED_EVENT, api, tokenStore } from '../../services/api/client';
import { accountApi } from '../../services/api/endpoints';
import type { User } from '../../types/api';
import { AuthProvider, useAuth } from './AuthContext';

function LogoutButton() {
  const { logout } = useAuth();

  return <button onClick={() => void logout()}>Log out</button>;
}

function ProfileProbe() {
  const { user } = useAuth();

  return <p>{user?.name ?? 'Signed out'}</p>;
}

describe('AuthContext', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    tokenStore.clear();
  });

  it('clears the stored token even when the logout request fails', async () => {
    render(
      <AuthProvider>
        <LogoutButton />
      </AuthProvider>,
    );

    tokenStore.set('stale-token');
    vi.spyOn(api, 'post').mockRejectedValue(new Error('offline'));

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(tokenStore.get()).toBeNull());
  });

  it('clears the stored token after a successful logout', async () => {
    render(
      <AuthProvider>
        <LogoutButton />
      </AuthProvider>,
    );

    tokenStore.set('valid-token');
    vi.spyOn(api, 'post').mockResolvedValue({ data: {} });

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(tokenStore.get()).toBeNull());
    expect(api.post).toHaveBeenCalledWith('/auth/logout');
  });

  it('clears auth state and shows a toast when a protected request is unauthorized', async () => {
    const user = {
      id: 1,
      name: 'Test User',
      email: 'test@example.test',
      status: 'active',
      email_verified_at: null,
      created_at: '2026-01-01T00:00:00Z',
    } as User;

    tokenStore.set('valid-token');
    vi.spyOn(accountApi, 'me').mockResolvedValue(user);

    render(
      <ToastProvider>
        <AuthProvider>
          <ProfileProbe />
        </AuthProvider>
      </ToastProvider>,
    );

    expect(await screen.findByText('Test User')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    });

    expect(tokenStore.get()).toBeNull();
    expect(screen.getByText('Signed out')).toBeInTheDocument();
    expect(await screen.findByRole('alert')).toHaveTextContent('Your session has expired.');
  });
});
