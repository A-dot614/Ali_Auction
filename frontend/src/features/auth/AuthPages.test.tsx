import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import {
  MemoryRouter,
  Route,
  Routes,
  RouterProvider,
  createMemoryRouter,
} from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError } from '../../services/api/client';
import type { User } from '../../types/api';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
  VerifyEmailPage,
} from './AuthPages';

const authMocks = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  verifyMfa: vi.fn(),
  logout: vi.fn(),
  refresh: vi.fn(),
}));

const apiMocks = vi.hoisted(() => ({
  forgotPassword: vi.fn(),
  resetPassword: vi.fn(),
  verifyEmail: vi.fn(),
}));

vi.mock('./AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    login: authMocks.login,
    register: authMocks.register,
    verifyMfa: authMocks.verifyMfa,
    logout: authMocks.logout,
    refresh: authMocks.refresh,
  }),
}));

vi.mock('../../services/api/endpoints', () => ({
  authApi: apiMocks,
}));

const user = {
  id: 1,
  name: 'Test User',
  email: 'user@example.test',
  status: 'active',
  email_verified_at: null,
  created_at: '2026-01-01T00:00:00Z',
} as User;

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });

  return { promise, resolve };
}

function renderAt(path: string, element: ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path.split('?')[0]} element={element} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('auth pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.forgotPassword.mockResolvedValue(undefined);
    apiMocks.resetPassword.mockResolvedValue(undefined);
    apiMocks.verifyEmail.mockResolvedValue(undefined);
    authMocks.verifyMfa.mockResolvedValue(undefined);
  });

  it('submits the forgot-password form and disables fields while pending', async () => {
    const pending = deferred<void>();
    apiMocks.forgotPassword.mockReturnValue(pending.promise);
    renderAt('/auth/forgot-password', <ForgotPasswordPage />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.test' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Request reset' }));

    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(apiMocks.forgotPassword).toHaveBeenCalledWith({ email: 'user@example.test' });

    pending.resolve();
    expect(
      await screen.findByText(/If the account is eligible, you will receive instructions/i),
    ).toBeInTheDocument();
  });

  it('submits the reset-password form with the link token', async () => {
    renderAt(
      '/auth/reset-password?token=reset-token&email=user%40example.test',
      <ResetPasswordPage />,
    );

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'new-password' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'new-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    await waitFor(() =>
      expect(apiMocks.resetPassword).toHaveBeenCalledWith({
        token: 'reset-token',
        email: 'user@example.test',
        password: 'new-password',
        password_confirmation: 'new-password',
      }),
    );
    expect(await screen.findByText('Password updated')).toBeInTheDocument();
  });

  it('rejects a reset form without a token', () => {
    renderAt('/auth/reset-password', <ResetPasswordPage />);

    expect(screen.getByText('This reset link is invalid or has expired.')).toBeInTheDocument();
    expect(apiMocks.resetPassword).not.toHaveBeenCalled();
  });

  it('verifies email using the id and hash from a deep link with signature query', async () => {
    const router = createMemoryRouter(
      [{ path: '/auth/verify-email/:id/:hash', element: <VerifyEmailPage /> }],
      { initialEntries: ['/auth/verify-email/42/abc?expires=123&signature=sig'] },
    );
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

    render(
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    await waitFor(() =>
      expect(apiMocks.verifyEmail).toHaveBeenCalledWith('42', 'abc', {
        expires: '123',
        signature: 'sig',
      }),
    );
    expect(await screen.findByText('Your email has been verified.')).toBeInTheDocument();
  });

  it('verifies email using id and hash from query params', async () => {
    renderAt('/auth/verify-email?id=7&hash=xyz', <VerifyEmailPage />);

    await waitFor(() =>
      expect(apiMocks.verifyEmail).toHaveBeenCalledWith('7', 'xyz', { id: '7', hash: 'xyz' }),
    );
  });

  it('navigates to the protected route that sent the visitor to login', async () => {
    authMocks.login.mockResolvedValue({ user, token: 'token' });
    const router = createMemoryRouter(
      [
        { path: '/auth/login', element: <LoginPage /> },
        { path: '/buyer/bids', element: <p>Bids destination</p> },
        { path: '/', element: <p>Home destination</p> },
      ],
      {
        initialEntries: [
          { pathname: '/auth/login', state: { from: { pathname: '/buyer/bids' } } },
        ],
      },
    );

    render(<RouterProvider router={router} />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Bids destination')).toBeInTheDocument();
  });

  it('exchanges an MFA challenge for a session before navigating', async () => {
    authMocks.login.mockResolvedValue({
      mfa_required: true,
      challenge_token: 'challenge-token',
      message: 'Verification required.',
    });
    const router = createMemoryRouter(
      [
        { path: '/auth/login', element: <LoginPage /> },
        { path: '/', element: <p>Home destination</p> },
      ],
      { initialEntries: ['/auth/login'] },
    );

    render(<RouterProvider router={router} />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Two-step verification')).toBeInTheDocument();
    expect(screen.queryByText('Home destination')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Verification code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));

    await waitFor(() =>
      expect(authMocks.verifyMfa).toHaveBeenCalledWith({
        challenge_token: 'challenge-token',
        code: '123456',
      }),
    );
    expect(await screen.findByText('Home destination')).toBeInTheDocument();
  });

  it('accepts a recovery code at the MFA verification step', async () => {
    authMocks.login.mockResolvedValue({
      mfa_required: true,
      challenge_token: 'challenge-token',
    });
    renderAt('/auth/login', <LoginPage />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    fireEvent.click(await screen.findByRole('button', { name: 'Use a recovery code' }));
    fireEvent.change(screen.getByLabelText('Recovery code'), {
      target: { value: 'recovery-123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify and continue' }));

    await waitFor(() =>
      expect(authMocks.verifyMfa).toHaveBeenCalledWith({
        challenge_token: 'challenge-token',
        recovery_code: 'recovery-123',
      }),
    );
  });

  it('displays API field validation errors on login', async () => {
    authMocks.login.mockRejectedValue(
      new ApiClientError(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'The given data was invalid.',
            details: { email: ['The email field must be a valid email address.'] },
          },
        },
        422,
      ),
    );

    renderAt('/auth/login', <LoginPage />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(
      await screen.findByText('The email field must be a valid email address.'),
    ).toBeInTheDocument();
  });

  it('displays API field validation errors on register', async () => {
    authMocks.register.mockRejectedValue(
      new ApiClientError(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'The given data was invalid.',
            details: { password: ['The password must be at least 8 characters.'] },
          },
        },
        422,
      ),
    );

    renderAt('/auth/register', <RegisterPage />);

    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Test User' },
    });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'new@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(
      await screen.findByText('The password must be at least 8 characters.'),
    ).toBeInTheDocument();
  });

  it('displays API field validation errors on reset password', async () => {
    apiMocks.resetPassword.mockRejectedValue(
      new ApiClientError(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'The given data was invalid.',
            details: { password: ['The password confirmation does not match.'] },
          },
        },
        422,
      ),
    );

    renderAt('/auth/reset-password?token=reset-token&email=user%40example.test', <ResetPasswordPage />);

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'new-password' },
    });
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'different-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    expect(
      await screen.findByText('The password confirmation does not match.'),
    ).toBeInTheDocument();
  });

  it('displays API form-level error message when no field details match on login', async () => {
    authMocks.login.mockRejectedValue(
      new ApiClientError(
        {
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'The provided credentials are incorrect.',
          },
        },
        422,
      ),
    );

    renderAt('/auth/login', <LoginPage />);

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'user@example.test' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrong-pass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('The provided credentials are incorrect.')).toBeInTheDocument();
  });
});
