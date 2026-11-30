import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { RequestError } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../auth/AuthContext';
import { isApiClientError } from '../../services/api/client';
import { accountApi } from '../../services/api/endpoints';

export default function AccountEditPage() {
  usePageMeta({
    title: 'Edit account',
    description: 'Update your AliAuction.ca contact details.',
    path: '/account/edit',
  });

  const { user, refresh } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();
  const profile = useQuery({
    queryKey: ['me'],
    queryFn: ({ signal }) => accountApi.me(signal),
    initialData: user ?? undefined,
  });

  const [name, setName] = useState(profile.data?.name ?? '');
  const [phone, setPhone] = useState(profile.data?.phone ?? '');
  const [provinceCode, setProvinceCode] = useState(profile.data?.province_code ?? '');

  const mutation = useMutation({
    mutationFn: () =>
      accountApi.updateProfile({
        name,
        phone: phone || null,
        province_code: provinceCode || null,
      }),
    onSuccess: async () => {
      toast.success('Account details updated.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['me'] }),
        refresh(),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to update your account.'),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    mutation.mutate();
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <Link to="/account" className="text-sm font-medium text-brand-700 hover:underline">
          ← My account
        </Link>
        <p className="eyebrow mt-4 text-brass-600">Profile settings</p>
        <h1 className="font-display mt-1 text-3xl leading-tight text-ink-900">Edit account</h1>
        <p className="mt-1 text-sm text-ink-700/55">
          Keep your name, phone and Canadian province up to date for delivery and bidding.
        </p>
      </div>

      {profile.isError && (
        <div className="mt-4">
          <RequestError
            error={profile.error}
            message="Could not load your profile."
            onRetry={() => void profile.refetch()}
          />
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-4 surface p-6"
      >
        <Field label="Full name" name="name">
          <Input
            id="name"
            name="name"
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="Phone (optional)" name="phone" hint="Used only for delivery updates.">
          <Input
            id="phone"
            name="phone"
            type="tel"
            maxLength={32}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </Field>
        <Field label="Province code (optional)" name="province_code" hint="Two-letter Canadian province code.">
          <Input
            id="province_code"
            name="province_code"
            maxLength={2}
            placeholder="ON"
            value={provinceCode}
            onChange={(event) => setProvinceCode(event.target.value.toUpperCase())}
          />
        </Field>
        <div>
          <Button type="submit" isLoading={mutation.isPending}>
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}
