import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '../../components/ui/Toast';
import type { MfaStatus } from '../../services/api/endpoints';
import SecurityPage from './SecurityPage';

const apiMocks = vi.hoisted(() => ({
  status: vi.fn(),
  enroll: vi.fn(),
  confirm: vi.fn(),
  disable: vi.fn(),
  recoveryCodes: vi.fn(),
}));

vi.mock('../../services/api/endpoints', () => ({
  mfaApi: apiMocks,
}));

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

  return render(
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <SecurityPage />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

const disabledStatus: MfaStatus = {
  enabled: false,
  enrolled: false,
  required: false,
  confirmed_at: null,
};

const enabledStatus: MfaStatus = {
  enabled: true,
  enrolled: true,
  required: false,
  confirmed_at: '2026-01-01T00:00:00Z',
};

describe('security settings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.status.mockResolvedValue(disabledStatus);
    apiMocks.enroll.mockResolvedValue({
      secret: 'JBSWY3DPEHPK3PXP',
      provisioning_uri: 'otpauth://totp/AliAuction:user?secret=JBSWY3DPEHPK3PXP',
    });
    apiMocks.confirm.mockResolvedValue({ enabled: true, recovery_codes: ['code-one', 'code-two'] });
    apiMocks.disable.mockResolvedValue(undefined);
    apiMocks.recoveryCodes.mockResolvedValue({ recovery_codes: ['fresh-one', 'fresh-two'] });
  });

  it('enrolls, confirms, shows recovery codes once and hides the secret after confirmation', async () => {
    renderPage();

    expect(await screen.findByText('Not enabled')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Set up two-step verification' }));

    expect(await screen.findByText('JBSWY3DPEHPK3PXP')).toBeInTheDocument();
    expect(screen.getByText(/otpauth:\/\/totp\/AliAuction/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Authenticator code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm setup' }));

    await waitFor(() => expect(apiMocks.confirm).toHaveBeenCalledWith('123456'));
    expect(await screen.findByText('code-one')).toBeInTheDocument();
    expect(screen.getByText(/They will not be shown again/)).toBeInTheDocument();

    apiMocks.status.mockResolvedValue(enabledStatus);
    fireEvent.click(screen.getByRole('button', { name: "I've saved these codes" }));

    await waitFor(() => expect(screen.queryByText('code-one')).not.toBeInTheDocument());
    expect(screen.queryByText('JBSWY3DPEHPK3PXP')).not.toBeInTheDocument();
  });

  it('regenerates recovery codes and disables with a recovery code', async () => {
    apiMocks.status.mockResolvedValue(enabledStatus);
    renderPage();

    fireEvent.click(
      await screen.findByRole('button', { name: 'Regenerate recovery codes' }),
    );
    expect(await screen.findByText('fresh-one')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Use a recovery code' }));
    fireEvent.change(screen.getByLabelText('Recovery code'), {
      target: { value: 'code-two' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Disable two-step verification' }));

    await waitFor(() =>
      expect(apiMocks.disable).toHaveBeenCalledWith({ recovery_code: 'code-two' }),
    );
  });
});
