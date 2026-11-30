import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../../components/ui/Button';
import { ErrorMessage, Spinner, StatusBadge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { accountApi, authApi } from '../../services/api/endpoints';

export function AccountPage() {
  useDocumentTitle('My account');
  const { user } = useAuth();
  const toast = useToast();
  const profile = useQuery({
    queryKey: ['me'],
    queryFn: ({ signal }) => accountApi.me(signal),
    initialData: user ?? undefined,
  });

  const resend = useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: () => toast.success('Verification request received.'),
    onError: () => toast.error('Could not submit a verification request. Try again later.'),
  });

  const shortcuts = [
    { to: '/account/edit', label: 'Edit profile', hint: 'Name, phone and address' },
    { to: '/account/security', label: 'Security settings', hint: 'Password, MFA and sessions' },
    { to: '/account/payment-methods', label: 'Payment methods', hint: 'Saved cards for checkout' },
    { to: '/buyer/orders', label: 'Orders', hint: 'Won lots and payment status' },
    { to: '/buyer/bids', label: 'My bids', hint: 'Everything you are bidding on' },
    { to: '/buyer/watchlist', label: 'Watchlist', hint: 'Lots you are following' },
    { to: '/buyer/offers', label: 'Offers', hint: 'Best offers and counters' },
    { to: '/messages', label: 'Messages', hint: 'Seller conversations' },
    { to: '/buyer/saved-searches', label: 'Saved searches', hint: 'Searches you follow' },
    { to: '/notifications', label: 'Notifications', hint: 'Bids, wins and updates' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="eyebrow text-brass-600">Account</p>
        <h1 className="font-display mt-2 text-3xl leading-tight text-ink-900">My account</h1>
        <p className="mt-1.5 text-sm text-ink-700/55">
          Your identity, verification and the pages you visit most.
        </p>
      </header>

      {profile.isPending && <Spinner label="Loading profile" />}
      {profile.isError && <ErrorMessage message="Could not load your profile." />}

      {profile.data && (
        <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_0.75fr]">
          <section className="surface overflow-hidden">
            <div className="flex items-center gap-4 border-b border-cream-200 px-6 py-6">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-ink-900 font-display text-xl text-brass-300">
                {profile.data.name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="font-display truncate text-xl text-ink-900">{profile.data.name}</p>
                <p className="truncate text-sm text-ink-700/55">{profile.data.email}</p>
              </div>
            </div>

            <dl className="grid gap-x-6 gap-y-5 px-6 py-6 sm:grid-cols-2">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">
                  Account status
                </dt>
                <dd className="mt-1.5">
                  <StatusBadge status={profile.data.status} />
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">
                  Email verification
                </dt>
                <dd className="mt-1.5">
                  {profile.data.email_verified_at ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                      <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />
                      Verified
                    </span>
                  ) : (
                    <div className="flex flex-col items-start gap-2">
                      <span className="text-sm font-medium text-amber-700">Not verified</span>
                      <Button
                        type="button"
                        variant="secondary"
                        isLoading={resend.isPending}
                        onClick={() => resend.mutate()}
                      >
                        Resend verification
                      </Button>
                    </div>
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">
                  Roles
                </dt>
                <dd className="mt-1.5 flex flex-wrap gap-2">
                  {profile.data.roles?.length ? (
                    profile.data.roles.map((role) => <StatusBadge key={role} status={role} />)
                  ) : (
                    <span className="text-sm text-ink-700/55">Buyer</span>
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className="surface overflow-hidden">
            <h2 className="border-b border-cream-200 px-5 py-4 font-display text-lg text-ink-900">
              Shortcuts
            </h2>
            <ul className="divide-y divide-cream-200">
              {shortcuts.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-cream-50"
                  >
                    <span>
                      <span className="block text-sm font-semibold text-ink-900 group-hover:text-brand-800">
                        {item.label}
                      </span>
                      <span className="block text-xs text-ink-700/50">{item.hint}</span>
                    </span>
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="size-4 shrink-0 text-brass-500 transition group-hover:translate-x-0.5"
                    >
                      <path d="M4 10h12m-5-5 5 5-5 5" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
