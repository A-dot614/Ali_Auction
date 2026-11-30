import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { CardSkeleton, Skeleton } from '../../components/ui/Skeleton';
import { RequestError, StatusBadge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { sellerApi } from '../../services/api/endpoints';
import type { SellerProfile } from '../../types/api';

function missingProfile(error: unknown): boolean {
  return (
    isApiClientError(error) &&
    ['SELLER_PROFILE_NOT_FOUND', 'SELLER_PROFILE_REQUIRED'].includes(error.code)
  );
}

type SellerType = 'individual' | 'business' | 'institutional';

type SellerFormValues = {
  storeName: string;
  sellerType: SellerType;
  legalName: string;
  description: string;
};

export default function SellerOnboardingPage() {
  usePageMeta({
    title: 'Seller onboarding',
    description: 'Set up your AliAuction.ca seller profile and payout account.',
    path: '/seller/onboarding',
  });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [overrides, setOverrides] = useState<Partial<SellerFormValues>>({});
  const [onboardingError, setOnboardingError] = useState<string | null>(null);
  const [onboardingUrl, setOnboardingUrl] = useState<string | null>(null);

  const profile = useQuery({
    queryKey: ['seller', 'profile'],
    queryFn: sellerApi.profile,
    retry: false,
  });

  const sellerProfile = profile.data ?? null;
  const missing = profile.isError && missingProfile(profile.error);

  const payout = useQuery({
    queryKey: ['seller', 'payout-account'],
    queryFn: sellerApi.payoutAccount,
    enabled: sellerProfile !== null,
    retry: false,
  });

  const profileSellerType: SellerType = ['individual', 'business', 'institutional'].includes(
    sellerProfile?.seller_type ?? '',
  )
    ? (sellerProfile?.seller_type as SellerType)
    : 'individual';

  const values: SellerFormValues = {
    storeName: overrides.storeName ?? sellerProfile?.store_name ?? '',
    sellerType: overrides.sellerType ?? profileSellerType,
    legalName: overrides.legalName ?? sellerProfile?.legal_name ?? '',
    description: overrides.description ?? sellerProfile?.description ?? '',
  };

  function setField<K extends keyof SellerFormValues>(key: K, value: SellerFormValues[K]) {
    setOverrides((current) => ({ ...current, [key]: value }));
  }

  const saveProfile = useMutation({
    mutationFn: () =>
      sellerProfile
        ? sellerApi.updateProfile({
            store_name: values.storeName,
            legal_name: values.legalName || null,
            description: values.description || null,
          })
        : sellerApi.createProfile({
            seller_type: values.sellerType,
            store_name: values.storeName,
            legal_name: values.legalName || null,
            description: values.description || null,
          }),
    onSuccess: async (updated: SellerProfile) => {
      setOverrides({});
      toast.success('Seller profile saved.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['seller', 'profile'] }),
        queryClient.invalidateQueries({ queryKey: ['seller', 'payout-account'] }),
      ]);
      if (updated.verification_status) {
        setOnboardingError(null);
      }
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to save your seller profile.'),
  });

  const startOnboarding = useMutation({
    mutationFn: sellerApi.startPayoutOnboarding,
    onSuccess: (result) => {
      setOnboardingError(null);
      if (result.onboarding_url) {
        setOnboardingUrl(result.onboarding_url);
        toast.success('Payout onboarding link created.');
      } else {
        setOnboardingError('The provider did not return an onboarding link.');
      }
    },
    onError: (error: unknown) => {
      setOnboardingUrl(null);
      setOnboardingError(
        isApiClientError(error)
          ? error.message
          : 'Payout onboarding is unavailable right now. Please try again later.',
      );
      toast.error('Payout onboarding could not be started.');
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    saveProfile.mutate();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/seller/listings" className="text-sm font-medium text-brand-700 hover:underline">
        ← My listings
      </Link>
      <h1 className="mt-4 font-display text-3xl leading-tight text-ink-900">Seller onboarding</h1>
      <p className="mt-1 text-sm text-ink-700/55">
        Complete your seller profile, then connect a payout account before selling.
      </p>

      {profile.isPending && <div className="mt-6"><CardSkeleton rows={3} /></div>}
      {profile.isError && !missing && (
        <div className="mt-6">
          <RequestError
            error={profile.error}
            message="Could not load your seller profile."
            onRetry={() => void profile.refetch()}
          />
        </div>
      )}
      {missing && (
        <p className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          You do not have a seller profile yet. Complete the form below to create one.
        </p>
      )}

      {(profile.isSuccess || missing) && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-4 surface p-6"
        >
          {!sellerProfile && (
            <Field label="Seller type" name="seller_type">
              <select
                id="seller_type"
                name="seller_type"
                value={values.sellerType}
                onChange={(event) =>
                  setField('sellerType', event.target.value as SellerType)
                }
                className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
              >
                <option value="individual">Individual</option>
                <option value="business">Business</option>
                <option value="institutional">Institutional</option>
              </select>
            </Field>
          )}
          <Field label="Store name" name="store_name">
            <Input
              id="store_name"
              name="store_name"
              required
              maxLength={160}
              value={values.storeName}
              onChange={(event) => setField('storeName', event.target.value)}
            />
          </Field>
          <Field label="Legal name (optional)" name="legal_name">
            <Input
              id="legal_name"
              name="legal_name"
              maxLength={160}
              value={values.legalName}
              onChange={(event) => setField('legalName', event.target.value)}
            />
          </Field>
          <Field label="Store description (optional)" name="description">
            <Textarea
              id="description"
              name="description"
              maxLength={3000}
              value={values.description}
              onChange={(event) => setField('description', event.target.value)}
            />
          </Field>
          <div>
            <Button type="submit" isLoading={saveProfile.isPending}>
              {sellerProfile ? 'Save seller profile' : 'Create seller profile'}
            </Button>
          </div>
        </form>
      )}

      {sellerProfile && (
        <section className="mt-8 surface p-6">
          <h2 className="text-lg font-bold text-ink-900">Verification</h2>
          <div className="mt-3 flex items-center gap-3">
            <StatusBadge status={sellerProfile.verification_status ?? 'not_submitted'} />
            <span className="text-sm text-ink-700/70">
              Profile status: {sellerProfile.status.replaceAll('_', ' ')}
            </span>
          </div>

          <h3 className="mt-6 font-semibold text-ink-900">Payout account</h3>
          {payout.isPending && <div className="mt-3"><Skeleton className="h-12 w-full" /></div>}
          {payout.isError && (
            <div className="mt-3">
              <RequestError
                error={payout.error}
                message="Could not load your payout account status."
                onRetry={() => void payout.refetch()}
              />
            </div>
          )}
          {payout.data && (
            <div className="mt-3">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-ink-700/55">Provider</dt>
                  <dd className="font-medium">{payout.data.provider}</dd>
                </div>
                <div>
                  <dt className="text-ink-700/55">Onboarding</dt>
                  <dd className="font-medium">
                    <StatusBadge status={payout.data.onboarding_status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-700/55">Charges enabled</dt>
                  <dd className="font-medium">{payout.data.charges_enabled ? 'Yes' : 'No'}</dd>
                </div>
                <div>
                  <dt className="text-ink-700/55">Payouts enabled</dt>
                  <dd className="font-medium">{payout.data.payouts_enabled ? 'Yes' : 'No'}</dd>
                </div>
              </dl>
              {!payout.data.configured && (
                <p className="mt-3 text-xs text-ink-700/55">
                  No payout account has been connected yet.
                </p>
              )}
            </div>
          )}

          <div className="mt-5">
            <Button
              type="button"
              isLoading={startOnboarding.isPending}
              onClick={() => startOnboarding.mutate()}
            >
              Start payout onboarding
            </Button>
            {onboardingError && (
              <p className="mt-3 text-sm text-red-700" role="alert">
                {onboardingError}
              </p>
            )}
            {onboardingUrl && (
              <p className="mt-3 text-sm text-emerald-700">
                <a href={onboardingUrl} rel="noopener noreferrer" className="font-semibold underline">
                  Continue to the payment provider
                </a>
                {' '}— only the provider can finish account setup.
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
