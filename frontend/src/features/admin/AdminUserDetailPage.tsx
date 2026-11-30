import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { RequestError, Spinner } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { PageHeader, SectionCard } from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';

const statuses = ['pending_verification', 'active', 'suspended', 'closed'];

export default function AdminUserDetailPage() {
  const { userId = '' } = useParams();
  usePageMeta({ title: 'User detail', description: 'Manage a marketplace account.', path: `/admin/users/${userId}` });

  const queryClient = useQueryClient();
  const toast = useToast();
  const user = useQuery({ queryKey: ['admin', 'user', userId], queryFn: () => adminApi.user(userId) });
  const roles = useQuery({ queryKey: ['admin', 'roles'], queryFn: adminApi.roles });
  const [form, setForm] = useState({ name: '', email: '', phone: '', status: 'active', email_verified: true });
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  useEffect(() => {
    if (user.data) {
      setForm({
        name: user.data.name,
        email: user.data.email,
        phone: user.data.phone ?? '',
        status: user.data.status,
        email_verified: Boolean(user.data.email_verified_at),
      });
      setSelectedRoles(user.data.roles ?? []);
    }
  }, [user.data]);

  const save = useMutation({
    mutationFn: () =>
      adminApi.updateUser(userId, {
        name: form.name,
        email: form.email,
        phone: form.phone || null,
        status: form.status,
        email_verified: form.email_verified,
        roles: selectedRoles,
      }),
    onSuccess: async () => {
      toast.success('User updated.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'user', userId] });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update this user.'),
  });

  const resetPassword = useMutation({
    mutationFn: () => adminApi.resetUserPassword(userId),
    onSuccess: (data) => {
      setTemporaryPassword(data.temporary_password);
      toast.success('Password reset. Share the one-time password securely.');
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not reset the password.'),
  });

  if (user.isPending) {
    return <Spinner label="Loading user" />;
  }

  if (user.isError) {
    return <RequestError message="Could not load this user." error={user.error} onRetry={() => void user.refetch()} />;
  }

  const counts = user.data.counts ?? {};

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="People"
        title={user.data.name}
        description={user.data.email}
        actions={
          <Link to="/admin/users" className="btn-ghost text-sm">
            ← Back to users
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          ['Status', user.data.status],
          ['Listings', String(counts.listings ?? 0)],
          ['Bids', String(counts.bids ?? 0)],
          ['Orders', String(counts.orders ?? 0)],
        ].map(([label, value]) => (
          <div key={label} className="surface p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">{label}</p>
            <p className="mt-1 font-display text-xl text-ink-900">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <SectionCard title="Account">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" name="user_name">
                <Input id="user_name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              </Field>
              <Field label="Email" name="user_email">
                <Input id="user_email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
              </Field>
              <Field label="Phone" name="user_phone">
                <Input id="user_phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              </Field>
              <Field label="Status" name="user_status">
                <select
                  id="user_status"
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value })}
                  className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm"
                >
                  {statuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                </select>
              </Field>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm text-ink-800">
              <input type="checkbox" checked={form.email_verified} onChange={(event) => setForm({ ...form, email_verified: event.target.checked })} />
              Email verified
            </label>
            <div className="mt-5 flex justify-end">
              <Button type="submit" isLoading={save.isPending}>Save changes</Button>
            </div>
          </SectionCard>
        </form>

        <div className="flex flex-col gap-5">
          <SectionCard title="Roles & access">
            <div className="flex flex-col gap-2">
              {(roles.data ?? []).map((role) => (
                <label key={role.slug} className="flex items-center justify-between gap-2 rounded-lg border border-cream-200 px-3 py-2 text-sm">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedRoles.includes(role.slug)}
                      onChange={(event) =>
                        setSelectedRoles((current) =>
                          event.target.checked ? [...current, role.slug] : current.filter((slug) => slug !== role.slug),
                        )
                      }
                    />
                    {role.name}
                  </span>
                  <span className="text-xs text-ink-700/45">{role.permissions_count} perms</span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-ink-700/50">Role changes take effect immediately and are audit-logged.</p>
          </SectionCard>

          <SectionCard title="Password">
            <p className="text-sm text-ink-700/60">Reset the password and share the one-time value with the account owner.</p>
            <Button className="mt-3" variant="secondary" isLoading={resetPassword.isPending} onClick={() => resetPassword.mutate()}>
              Reset password
            </Button>
            {temporaryPassword && (
              <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700">Temporary password</p>
                <p className="mt-1 font-mono text-sm text-ink-900">{temporaryPassword}</p>
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
