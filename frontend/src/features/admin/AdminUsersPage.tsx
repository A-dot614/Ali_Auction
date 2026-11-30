import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { EmptyState, RequestError, StatusBadge } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import {
  FilterChips,
  PageHeader,
  Pagination,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';
import type { User } from '../../types/api';

const statuses = ['active', 'suspended', 'closed'];

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function AdminUsersPage() {
  usePageMeta({ title: 'Users', description: 'Manage marketplace users.', path: '/admin/users' });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState('');
  const [target, setTarget] = useState<{ id: number; name: string; status: string } | null>(null);
  const [status, setStatus] = useState('active');
  const [reason, setReason] = useState('');
  const [creating, setCreating] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', status: 'active', role: 'buyer' });
  const [createdPassword, setCreatedPassword] = useState<string | null>(null);
  const roles = useQuery({ queryKey: ['admin', 'roles'], queryFn: adminApi.roles, enabled: creating });

  const createUser = useMutation({
    mutationFn: () =>
      adminApi.createUser({
        name: newUser.name.trim(),
        email: newUser.email.trim(),
        status: newUser.status,
        roles: [newUser.role],
      }),
    onSuccess: async (created) => {
      setCreatedPassword(created.temporary_password ?? null);
      setNewUser({ name: '', email: '', status: 'active', role: 'buyer' });
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not create this user.'),
  });

  const users = useQuery({
    queryKey: ['admin', 'users', query, page],
    queryFn: () => adminApi.users({ q: query, page, per_page: 20 }),
  });

  const update = useMutation({
    mutationFn: () =>
      adminApi.updateUserStatus(target!.id, {
        status: status as 'active' | 'suspended' | 'closed',
        reason: reason.trim(),
      }),
    onSuccess: async (user) => {
      toast.success(`User #${user.id} is now ${user.status}.`);
      setTarget(null);
      setReason('');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update this user.'),
  });

  const openTarget = (user: { id: number; name: string; status: string }) => {
    setTarget(user);
    setStatus(user.status === 'active' ? 'suspended' : 'active');
    setReason('');
  };

  const handleSearch = (event: FormEvent) => {
    event.preventDefault();
    setQuery(search.trim());
    setPage(1);
  };

  const rows: User[] = users.data?.data ?? [];
  const filtered = roleFilter
    ? rows.filter((user) => user.roles?.includes(roleFilter))
    : rows;
  const counts = {
    active: rows.filter((user) => user.status === 'active').length,
    suspended: rows.filter((user) => user.status === 'suspended').length,
    sellers: rows.filter((user) => user.roles?.includes('seller')).length,
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="People"
        title="Users"
        description="Search accounts, review verification state and change access safely with an audit reason."
        actions={
          <>
          <Button type="button" onClick={() => { setCreating(true); setCreatedPassword(null); }}>New user</Button>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              aria-label="Search users"
              placeholder="Name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="min-h-10 w-52 rounded-xl border border-cream-300 bg-white px-3 text-sm text-ink-900 shadow-[var(--shadow-inset)] placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
            <Button type="submit" className="min-h-10">
              Search
            </Button>
          </form>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Active (page)" value={counts.active} icon="users" />
        <StatCard compact label="Suspended (page)" value={counts.suspended} icon="alert" tone={counts.suspended ? 'danger' : 'ink'} />
        <StatCard compact label="Sellers (page)" value={counts.sellers} icon="store" tone="brass" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          value={roleFilter}
          onChange={(value) => setRoleFilter(value)}
          options={[
            { value: '', label: 'All roles', count: rows.length },
            { value: 'buyer', label: 'Buyers' },
            { value: 'seller', label: 'Sellers' },
            { value: 'admin', label: 'Admins' },
          ]}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setQuery('');
              setPage(1);
            }}
            className="text-xs font-semibold text-brand-700 hover:underline"
          >
            Clear “{query}”
          </button>
        )}
      </div>

      <SectionCard padded={false}>
        {users.isPending && (
          <div className="p-5">
            <CardSkeleton rows={4} />
          </div>
        )}
        {users.isError && (
          <div className="p-5">
            <RequestError
              error={users.error}
              message="Could not load users."
              onRetry={() => void users.refetch()}
            />
          </div>
        )}
        {users.isSuccess && filtered.length === 0 && (
          <div className="p-5">
            <EmptyState title="No users found">Try a different search or role.</EmptyState>
          </div>
        )}
        {users.isSuccess && filtered.length > 0 && (
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>User</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>Roles</th>
                  <th className={tableClasses.th}>Joined</th>
                  <th className={`${tableClasses.th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {filtered.map((user) => (
                  <tr key={user.id} className="transition hover:bg-cream-50/60">
                    <td className={tableClasses.td}>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-800">
                          {initials(user.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-900">{user.name}</p>
                          <p className="truncate text-xs text-ink-700/50">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={user.status} />
                    </td>
                    <td className={tableClasses.td}>
                      <div className="flex flex-wrap gap-1">
                        {(user.roles ?? []).map((role) => (
                          <span
                            key={role}
                            className="rounded-md bg-cream-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-700/60"
                          >
                            {role.replaceAll('_', ' ')}
                          </span>
                        ))}
                        {!user.roles?.length && <span className="text-xs text-ink-700/40">—</span>}
                      </div>
                    </td>
                    <td className={`${tableClasses.td} whitespace-nowrap text-xs text-ink-700/50`}>
                      {new Date(user.created_at).toLocaleDateString('en-CA')}
                    </td>
                    <td className={`${tableClasses.td} text-right`}>
                      <div className="flex justify-end gap-1.5">
                        <Link
                          to={`/admin/users/${user.id}`}
                          className="inline-flex min-h-9 items-center rounded-lg border border-cream-300 bg-white px-3 text-xs font-semibold text-ink-800 transition hover:border-brand-300"
                        >
                          Manage
                        </Link>
                        <Button
                          type="button"
                          variant="secondary"
                          className="min-h-9 px-3 text-xs"
                          onClick={() => openTarget(user)}
                        >
                          Change status
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {users.isSuccess && (
          <Pagination
            page={page}
            lastPage={users.data.meta.pagination?.last_page ?? 1}
            total={users.data.meta.pagination?.total}
            onChange={setPage}
          />
        )}
      </SectionCard>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 pt-16">
          <div className="w-full max-w-lg rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-lift)]">
            <h2 className="font-display text-xl text-ink-900">New user</h2>
            <p className="mt-1 text-xs text-ink-700/50">A temporary password is generated and shown once.</p>
            <form
              className="mt-4 grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                setCreatedPassword(null);
                createUser.mutate();
              }}
            >
              <Field label="Full name" name="new_user_name">
                <Input id="new_user_name" value={newUser.name} onChange={(event) => setNewUser({ ...newUser, name: event.target.value })} required />
              </Field>
              <Field label="Email" name="new_user_email">
                <Input id="new_user_email" type="email" value={newUser.email} onChange={(event) => setNewUser({ ...newUser, email: event.target.value })} required />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Role" name="new_user_role">
                  <select id="new_user_role" value={newUser.role} onChange={(event) => setNewUser({ ...newUser, role: event.target.value })} className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm">
                    {(roles.data ?? []).map((role) => <option key={role.slug} value={role.slug}>{role.name}</option>)}
                  </select>
                </Field>
                <Field label="Status" name="new_user_status">
                  <select id="new_user_status" value={newUser.status} onChange={(event) => setNewUser({ ...newUser, status: event.target.value })} className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm">
                    {statuses.map((value) => <option key={value} value={value}>{value.replaceAll('_', ' ')}</option>)}
                  </select>
                </Field>
              </div>
              {createdPassword && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-700">Temporary password</p>
                  <p className="mt-1 font-mono text-sm text-ink-900">{createdPassword}</p>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setCreating(false)}>Close</Button>
                <Button type="submit" isLoading={createUser.isPending}>Create user</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={target !== null}
        title={`Change status for ${target?.name ?? ''}`}
        description="The reason is stored in the audit log. Suspending a user revokes active sessions."
        confirmLabel="Change status"
        tone="danger"
        confirmDisabled={!reason.trim() || !statuses.includes(status)}
        isLoading={update.isPending}
        onCancel={() => setTarget(null)}
        onConfirm={() => update.mutate()}
      >
        <div className="flex flex-col gap-3">
          <Field label="New status" name="user_status">
            <select
              id="user_status"
              name="user_status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
            >
              {statuses.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Operator reason" name="user_status_reason">
            <Textarea
              id="user_status_reason"
              name="user_status_reason"
              required
              maxLength={1000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Field>
        </div>
      </ConfirmDialog>
    </div>
  );
}
