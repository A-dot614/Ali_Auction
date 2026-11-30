import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { ErrorMessage } from '../../components/ui/Feedback';
import { LogoMark } from '../../components/ui/Logo';
import { isApiClientError } from '../../services/api/client';
import { authApi, type MfaVerifyPayload } from '../../services/api/endpoints';
import type { DemoAccount } from '../../types/api';
import { useAuth } from './AuthContext';

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[26px] border border-cream-200 bg-white shadow-[var(--shadow-lift)] lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-10 text-cream-50 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-16 size-72 rounded-full bg-brass-500/25 blur-[90px]"
        />

        <Link to="/" className="relative flex items-center gap-2.5">
          <LogoMark className="size-10" />
          <span className="font-display text-xl tracking-tight text-cream-50">
            AliAuction<span className="text-brass-300">.ca</span>
          </span>
        </Link>

        <div className="relative">
          <p className="eyebrow text-brass-300">Members only</p>
          <p className="font-display mt-4 text-[2rem] leading-tight">
            Bid with confidence.
            <br />
            <span className="text-brass-300">Sell with reach.</span>
          </p>
          <ul className="mt-7 flex flex-col gap-3 text-sm text-cream-100/70">
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brass-400" />
              Transparent bids, instant outbid alerts
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brass-400" />
              Verified sellers across every province
            </li>
            <li className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brass-400" />
              Secure CAD checkout and dispute support
            </li>
          </ul>
        </div>

        <p className="relative text-[11px] uppercase tracking-[0.18em] text-cream-100/35">
          CAD-native · Proudly Canadian
        </p>
      </aside>

      <div className="p-6 sm:p-10">
        <h1 className="font-display text-3xl leading-tight text-ink-900">{title}</h1>
        <p className="mt-2 text-sm text-ink-700/60">{subtitle}</p>
        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}

function fieldError(error: unknown, field: string): string | undefined {
  if (isApiClientError(error)) {
    return error.details?.[field]?.[0];
  }

  return undefined;
}

function formError(error: unknown, fallback: string, fields: string[]): string | null {
  if (fields.some((field) => fieldError(error, field))) {
    return null;
  }

  return isApiClientError(error) ? error.message : fallback;
}

type LoginDestination = string | { pathname?: string; search?: string; hash?: string };

function roleDestination(roles: string[] | undefined): string {
  if (roles?.some((role) => role === 'admin' || role === 'super_admin')) {
    return '/admin';
  }

  if (roles?.includes('seller')) {
    return '/seller/dashboard';
  }

  if (roles?.includes('buyer')) {
    return '/buyer/dashboard';
  }

  return '/';
}

function loginDestination(state: unknown, roles?: string[]): string {
  const from = (state as { from?: LoginDestination } | null)?.from;

  if (typeof from === 'string') {
    return from.startsWith('/') && !from.startsWith('//') ? from : roleDestination(roles);
  }

  if (from?.pathname) {
    return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`;
  }

  return roleDestination(roles);
}

function MfaChallenge({
  challengeToken,
  onVerified,
}: {
  challengeToken: string;
  onVerified: () => void;
}) {
  const { verifyMfa } = useAuth();
  const [code, setCode] = useState('');
  const [useRecovery, setUseRecovery] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload: MfaVerifyPayload = useRecovery
      ? { challenge_token: challengeToken, recovery_code: code.trim() }
      : { challenge_token: challengeToken, code: code.trim() };

    try {
      await verifyMfa(payload);
      onVerified();
    } catch {
      // Do not surface server details that could describe the authenticator state.
      setError('That code could not be verified. Try again or use a recovery code.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Two-step verification"
      subtitle="Enter a code from your authenticator app to finish logging in."
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
        <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
          <Field
            label={useRecovery ? 'Recovery code' : 'Verification code'}
            name="mfa_code"
            error={error ?? undefined}
          >
            <Input
              id="mfa_code"
              name="mfa_code"
              inputMode={useRecovery ? 'text' : 'numeric'}
              autoComplete="one-time-code"
              required
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
          </Field>
          <Button type="submit" isLoading={isSubmitting}>
            Verify and continue
          </Button>
        </fieldset>
      </form>
      <button
        type="button"
        onClick={() => {
          setUseRecovery((current) => !current);
          setCode('');
          setError(null);
        }}
        className="mt-4 text-sm font-semibold text-brand-700 hover:underline"
      >
        {useRecovery ? 'Use an authenticator code' : 'Use a recovery code'}
      </button>
    </AuthShell>
  );
}

export function LoginPage() {
  useDocumentTitle('Log in');
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [challengeToken, setChallengeToken] = useState<string | null>(null);

  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);

  useEffect(() => {
    let active = true;

    const loadDemoAccounts = async () => {
      try {
        if (typeof authApi.demoAccounts === 'function') {
          const rows = await authApi.demoAccounts();
          if (active) {
            setDemoAccounts(rows);
          }
        }
      } catch {
        // Demo shortcuts are optional; the normal login form still works.
      }
    };

    void loadDemoAccounts();

    return () => {
      active = false;
    };
  }, []);

  const finishLogin = (roles?: string[]) =>
    navigate(loginDestination(location.state, roles), { replace: true });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const result = await login(email, password);

      if ('mfa_required' in result) {
        setChallengeToken(result.challenge_token);
      } else {
        finishLogin(result.user.roles);
      }
    } catch (loginError: unknown) {
      setError(loginError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (challengeToken) {
    return <MfaChallenge challengeToken={challengeToken} onVerified={() => finishLogin()} />;
  }

  const loginErrorMessage = error ? formError(error, 'Unable to log in.', ['email', 'password']) : null;
  const demos = demoAccounts;

  return (
    <AuthShell title="Welcome back" subtitle="Log in to bid, sell and manage your orders.">
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
        <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
          <Field label="Email" name="email" error={fieldError(error, 'email')}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Password" name="password" error={fieldError(error, 'password')}>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          {loginErrorMessage && (
            <p className="text-sm font-medium text-red-600" role="alert">
              {loginErrorMessage}
            </p>
          )}
          <Button type="submit" isLoading={isSubmitting}>
            Log in
          </Button>
        </fieldset>
      </form>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-700/55">
        <Link to="/auth/forgot-password" className="font-semibold text-brand-700 hover:underline">
          Forgot your password?
        </Link>
        <Link to="/auth/register" className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </div>

      {demos.length > 0 && (
        <div className="mt-7 rounded-2xl border border-cream-200 bg-cream-50/80 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/45">
            Demo accounts · password: password
          </p>
          <p className="mt-1 text-xs text-ink-700/55">
            Explore the marketplace instantly. Click a role to fill the form.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {demos.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  setError(null);
                }}
                className="rounded-xl border border-cream-300 bg-white px-3 py-2.5 text-left transition hover:border-brass-400 hover:bg-white"
              >
                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-600">
                  {account.label}
                </span>
                <span className="mt-0.5 block truncate text-xs text-ink-700/60">{account.email}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  );
}

export function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState<'buyer' | 'seller'>('buyer');
  const [name, setName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await register(name, email, password, {
        accountType,
        phone: phone.trim() || undefined,
        storeName: accountType === 'seller' ? storeName.trim() || name : undefined,
      });
      navigate(accountType === 'seller' ? '/seller/onboarding' : '/');
    } catch (registerError: unknown) {
      setError(registerError);
    } finally {
      setIsSubmitting(false);
    }
  };

  const registerErrorMessage = error
    ? formError(error, 'Unable to create your account.', [
        'name',
        'email',
        'password',
        'account_type',
        'store_name',
        'phone',
      ])
    : null;

  return (
    <AuthShell title="Create your account" subtitle="Join the AliAuction.ca marketplace.">
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
        <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
          <div>
            <p className="text-[13px] font-semibold text-ink-800">I want to</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Account type">
              {(
                [
                  { value: 'buyer', title: 'Buy & bid', hint: 'Shop auctions and fixed-price listings.' },
                  { value: 'seller', title: 'Sell items', hint: 'Open a store, list lots and get paid.' },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-2xl border p-3.5 transition ${
                    accountType === option.value
                      ? 'border-brand-500 bg-brand-50/70 shadow-[var(--shadow-inset)]'
                      : 'border-cream-300 bg-white hover:border-brass-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="account_type"
                    value={option.value}
                    checked={accountType === option.value}
                    onChange={() => setAccountType(option.value)}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink-900">{option.title}</span>
                    <span
                      aria-hidden="true"
                      className={`size-4 rounded-full border-2 ${
                        accountType === option.value
                          ? 'border-brand-600 bg-brand-600 ring-2 ring-white ring-inset'
                          : 'border-cream-300'
                      }`}
                    />
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-ink-700/55">{option.hint}</span>
                </label>
              ))}
            </div>
            {fieldError(error, 'account_type') && (
              <p className="mt-1.5 text-xs font-medium text-red-600">{fieldError(error, 'account_type')}</p>
            )}
          </div>

          <Field label="Full name" name="name" error={fieldError(error, 'name')}>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>

          {accountType === 'seller' && (
            <Field
              label="Store name"
              name="store_name"
              hint="Shown on your listings. You can change it later."
              error={fieldError(error, 'store_name')}
            >
              <Input
                id="store_name"
                name="store_name"
                autoComplete="organization"
                value={storeName}
                onChange={(event) => setStoreName(event.target.value)}
              />
            </Field>
          )}

          <Field label="Email" name="email" error={fieldError(error, 'email')}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>

          <Field label="Phone (optional)" name="phone" error={fieldError(error, 'phone')}>
            <Input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </Field>

          <Field
            label="Password"
            name="password"
            hint="At least 8 characters with letters and numbers."
            error={fieldError(error, 'password')}
          >
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          {registerErrorMessage && (
            <p className="text-sm font-medium text-red-600" role="alert">
              {registerErrorMessage}
            </p>
          )}
          <Button type="submit" isLoading={isSubmitting}>
            {accountType === 'seller' ? 'Create seller account' : 'Create account'}
          </Button>
        </fieldset>
      </form>
      <p className="mt-4 text-sm text-ink-700/55">
        Already have an account?{' '}
        <Link to="/auth/login" className="font-semibold text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  useDocumentTitle('Reset password');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await authApi.forgotPassword({ email: email.trim() });
      setSubmitted(true);
    } catch {
      // The generic response avoids confirming whether an account exists.
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AuthShell title="Check your next steps" subtitle="We have recorded your password reset request.">
        <p className="text-sm text-ink-700/70" role="status">
          If the account is eligible, you will receive instructions to choose a new password.
        </p>
        <p className="mt-4 text-sm">
          <Link to="/auth/login" className="font-semibold text-brand-700 hover:underline">
            Back to log in
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your account email to request a password reset."
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
        <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
          <Field label="Email" name="email" error={fieldError(error, 'email')}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          {error && (
            <p className="text-sm font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" isLoading={isSubmitting}>
            Request reset
          </Button>
        </fieldset>
      </form>
      <p className="mt-4 text-sm">
        <Link to="/auth/login" className="font-semibold text-brand-700 hover:underline">
          Back to log in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  useDocumentTitle('Choose a new password');
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [email, setEmail] = useState(searchParams.get('email') ?? '');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<unknown>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await authApi.resetPassword({
        token,
        email: email.trim(),
        password,
        password_confirmation: confirmation,
      });
      setDone(true);
    } catch (resetError: unknown) {
      setError(resetError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthShell title="Choose a new password" subtitle="This reset link is invalid or has expired.">
        <ErrorMessage message="Request a new password reset to continue." />
        <p className="mt-4 text-sm">
          <Link to="/auth/forgot-password" className="font-semibold text-brand-700 hover:underline">
            Request a new reset
          </Link>
        </p>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell title="Password updated" subtitle="You can now log in with your new password.">
        <Link to="/auth/login" className="font-semibold text-brand-700 hover:underline">
          Go to log in
        </Link>
      </AuthShell>
    );
  }

  const resetErrorMessage = error
    ? formError(error, 'This reset link is invalid or has expired.', ['email', 'password'])
    : null;

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least eight characters.">
      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
        <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
          <Field label="Email" name="email" error={fieldError(error, 'email')}>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="New password" name="password" error={fieldError(error, 'password')}>
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Field label="Confirm password" name="password_confirmation">
            <PasswordInput
              id="password_confirmation"
              name="password_confirmation"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
            />
          </Field>
          {resetErrorMessage && (
            <p className="text-sm font-medium text-red-600" role="alert">
              {resetErrorMessage}
            </p>
          )}
          <Button type="submit" isLoading={isSubmitting}>
            Update password
          </Button>
        </fieldset>
      </form>
    </AuthShell>
  );
}

/** Handles both /auth/verify-email?id=…&hash=… and /auth/verify-email/{id}/{hash} links. */
export function VerifyEmailPage() {
  useDocumentTitle('Verify email');
  const params = useParams();
  const [searchParams] = useSearchParams();
  const id = params.id ?? searchParams.get('id') ?? '';
  const hash = params.hash ?? searchParams.get('hash') ?? '';
  const query = Object.fromEntries(searchParams.entries());
  const queryKey = searchParams.toString();
  const attempted = useRef<string | null>(null);

  const { mutate, isPending, isSuccess, isError } = useMutation({
    mutationFn: () => authApi.verifyEmail(id, hash, query),
  });

  useEffect(() => {
    const key = `${id}:${hash}:${queryKey}`;

    if (id && hash && attempted.current !== key) {
      attempted.current = key;
      mutate();
    }
  }, [id, hash, queryKey, mutate]);

  return (
    <AuthShell title="Verify email" subtitle="Checking your verification link.">
      {isPending && <p className="text-sm text-ink-700/70">Checking link…</p>}
      {isSuccess && (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-emerald-700" role="status">
            Your email has been verified.
          </p>
          <Link to="/account" className="font-semibold text-brand-700 hover:underline">
            Go to your account
          </Link>
        </div>
      )}
      {(isError || !id || !hash) && (
        <div className="flex flex-col gap-3">
          <ErrorMessage message="We couldn't verify this link. Request a new one from your account page." />
          <Link
            to="/auth/login"
            className="font-semibold text-brand-700 hover:underline"
          >
            Back to log in
          </Link>
        </div>
      )}
    </AuthShell>
  );
}
