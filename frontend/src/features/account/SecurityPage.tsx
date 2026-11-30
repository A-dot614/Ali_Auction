import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { RequestError, Spinner } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { mfaApi, type MfaEnrollment } from '../../services/api/endpoints';

/** Two-step verification is optional; this page only reports and manages the backend contract. */
export default function SecurityPage() {
  useDocumentTitle('Security settings');
  const queryClient = useQueryClient();
  const toast = useToast();
  const [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null);
  const [confirmCode, setConfirmCode] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [useRecoveryToDisable, setUseRecoveryToDisable] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  const status = useQuery({
    queryKey: ['auth', 'mfa'],
    queryFn: ({ signal }) => mfaApi.status(signal),
  });

  const refreshStatus = async () => {
    await queryClient.invalidateQueries({ queryKey: ['auth', 'mfa'] });
  };

  const enroll = useMutation({
    mutationFn: mfaApi.enroll,
    onSuccess: (result) => {
      setConfirmCode('');
      // The secret is kept in component state only and is never logged or persisted.
      setEnrollment(result);
    },
    onError: () => toast.error('Could not start verification setup. Try again later.'),
  });

  const confirm = useMutation({
    mutationFn: () => mfaApi.confirm(confirmCode.trim()),
    onSuccess: async (result) => {
      setEnrollment(null);
      setConfirmCode('');
      setRecoveryCodes(result.recovery_codes);
      await refreshStatus();
    },
    onError: () => toast.error('That verification code was not accepted.'),
  });

  const disable = useMutation({
    mutationFn: () =>
      mfaApi.disable(
        useRecoveryToDisable
          ? { recovery_code: disableCode.trim() }
          : { code: disableCode.trim() },
      ),
    onSuccess: async () => {
      setDisableCode('');
      setRecoveryCodes(null);
      await refreshStatus();
    },
    onError: () => toast.error('Could not disable two-step verification with that code.'),
  });

  const regenerate = useMutation({
    mutationFn: mfaApi.recoveryCodes,
    onSuccess: (result) => {
      setRecoveryCodes(result.recovery_codes);
      toast.success('New recovery codes are ready to copy.');
    },
    onError: () => toast.error('Could not generate recovery codes. Try again later.'),
  });

  const handleConfirm = (event: FormEvent) => {
    event.preventDefault();
    confirm.mutate();
  };

  const handleDisable = (event: FormEvent) => {
    event.preventDefault();
    disable.mutate();
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl leading-tight text-ink-900">Security settings</h1>
        <p className="mt-1 text-sm text-ink-700/55">
          Two-step verification is optional and is only active after it is confirmed.
        </p>
      </div>

      {status.isPending && <Spinner label="Loading security settings" />}
      {status.isError && (
        <RequestError
          error={status.error}
          message="Two-step verification status is unavailable."
          onRetry={() => void status.refetch()}
        />
      )}

      {status.data && (
        <section className="surface p-6">
          <h2 className="text-lg font-bold text-ink-900">Two-step verification</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-700/55">Status</dt>
              <dd className="font-medium text-ink-900">
                {status.data.enabled ? 'Enabled' : 'Not enabled'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-700/55">Setup</dt>
              <dd className="font-medium text-ink-900">
                {status.data.enrolled ? 'Started' : 'Not started'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-700/55">Required by policy</dt>
              <dd className="font-medium text-ink-900">
                {status.data.required ? 'Yes' : 'No'}
              </dd>
            </div>
            <div>
              <dt className="text-ink-700/55">Confirmed</dt>
              <dd className="font-medium text-ink-900">
                {status.data.confirmed_at
                  ? new Date(status.data.confirmed_at).toLocaleString('en-CA')
                  : 'Not confirmed'}
              </dd>
            </div>
          </dl>

          {!status.data.enrolled && !enrollment && (
            <div className="mt-5">
              <Button
                type="button"
                isLoading={enroll.isPending}
                onClick={() => enroll.mutate()}
              >
                Set up two-step verification
              </Button>
            </div>
          )}

          {!status.data.enrolled && enrollment && (
            <div className="mt-5 flex flex-col gap-4">
              <p className="text-sm text-ink-700/70">
                Add this secret to your authenticator app, then enter a current code to confirm.
              </p>
              <div className="rounded-lg bg-cream-100 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-700/55">Secret</p>
                <code className="mt-1 block break-all text-sm text-ink-900">
                  {enrollment.secret}
                </code>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-700/55">
                  Provisioning URI
                </p>
                <code className="mt-1 block break-all text-xs text-ink-800">
                  {enrollment.provisioning_uri}
                </code>
              </div>
              <form onSubmit={handleConfirm} className="flex flex-col gap-3">
                <fieldset disabled={confirm.isPending} className="flex flex-col gap-3">
                  <Field label="Authenticator code" name="confirm_code">
                    <Input
                      id="confirm_code"
                      name="confirm_code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      value={confirmCode}
                      onChange={(event) => setConfirmCode(event.target.value)}
                    />
                  </Field>
                  <Button type="submit" isLoading={confirm.isPending}>
                    Confirm setup
                  </Button>
                </fieldset>
              </form>
            </div>
          )}

          {status.data.enrolled && !status.data.enabled && (
            <div className="mt-5">
              <Button
                type="button"
                variant="secondary"
                isLoading={enroll.isPending}
                onClick={() => enroll.mutate()}
              >
                Continue setup
              </Button>
            </div>
          )}

          {status.data.enabled && (
            <div className="mt-5 flex flex-col gap-4 border-t border-slate-100 pt-5">
              <form onSubmit={handleDisable} className="flex flex-col gap-3">
                <fieldset disabled={disable.isPending} className="flex flex-col gap-3">
                  <Field
                    label={useRecoveryToDisable ? 'Recovery code' : 'Authenticator code'}
                    name="disable_code"
                    hint="A current code is required to turn off two-step verification."
                  >
                    <Input
                      id="disable_code"
                      name="disable_code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      value={disableCode}
                      onChange={(event) => setDisableCode(event.target.value)}
                    />
                  </Field>
                  <Button type="submit" variant="danger" isLoading={disable.isPending}>
                    Disable two-step verification
                  </Button>
                </fieldset>
              </form>
              <button
                type="button"
                onClick={() => {
                  setUseRecoveryToDisable((current) => !current);
                  setDisableCode('');
                }}
                className="self-start text-sm font-semibold text-brand-700 hover:underline"
              >
                {useRecoveryToDisable ? 'Use an authenticator code' : 'Use a recovery code'}
              </button>
              <Button
                type="button"
                variant="secondary"
                isLoading={regenerate.isPending}
                onClick={() => regenerate.mutate()}
              >
                Regenerate recovery codes
              </Button>
            </div>
          )}
        </section>
      )}

      {recoveryCodes && recoveryCodes.length > 0 && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-6" aria-live="polite">
          <h2 className="text-lg font-bold text-amber-900">Recovery codes</h2>
          <p className="mt-1 text-sm text-amber-800">
            Copy these now and store them safely. They will not be shown again.
          </p>
          <ul className="mt-4 grid gap-2 font-mono text-sm text-amber-900 sm:grid-cols-2">
            {recoveryCodes.map((code, index) => (
              <li key={`${index}-${code}`}>{code}</li>
            ))}
          </ul>
          <div className="mt-4">
            <Button type="button" variant="secondary" onClick={() => setRecoveryCodes(null)}>
              I've saved these codes
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
