import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { RequestError, StatusBadge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { PageHeader, SectionCard, tableClasses } from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';
import type { Listing } from '../../types/api';
import { formatMinor } from '../../utils/format';

const statuses = ['', 'draft', 'pending_review', 'published', 'paused', 'rejected', 'sold', 'expired', 'removed'];

export default function AdminListingsPage() {
  usePageMeta({ title: 'Listings', description: 'Manage every marketplace listing.', path: '/admin/listings' });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [reason, setReason] = useState('');

  const listings = useQuery({
    queryKey: ['admin', 'listings', 'all'],
    queryFn: () => adminApi.listings(),
  });
  const categories = useQuery({ queryKey: ['admin', 'categories'], queryFn: adminApi.categories });

  const save = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, string | number | boolean | null> }) =>
      adminApi.updateListing(id, payload),
    onSuccess: async () => {
      toast.success('Listing updated.');
      setEditing(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'listings'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not update the listing.'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => adminApi.deleteListing(id),
    onSuccess: async () => {
      toast.success('Listing removed.');
      setDeleting(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'listings'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not remove the listing.'),
  });

  const moderate = useMutation({
    mutationFn: ({ id, action, note }: { id: number; action: string; note: string }) =>
      adminApi.moderate(id, action, note),
    onSuccess: async () => {
      toast.success('Moderation saved.');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'listings'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not moderate the listing.'),
  });

  const rows = (listings.data?.data ?? []).filter((listing) => {
    if (status && listing.status !== status) {
      return false;
    }
    const needle = query.trim().toLowerCase();
    return needle === '' || listing.title.toLowerCase().includes(needle);
  });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Listings"
        description="Edit content and terms, moderate submissions or remove policy-breaking listings. Every action is audit-logged."
      />

      <div className="flex flex-wrap items-center gap-2">
        <Input
          aria-label="Filter listings"
          placeholder="Filter by title"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-56"
        />
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm text-ink-900"
        >
          {statuses.map((option) => (
            <option key={option} value={option}>
              {option === '' ? 'All statuses' : option.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
        <span className="text-xs text-ink-700/50">{rows.length} shown</span>
      </div>

      <SectionCard title="Catalogue" padded={false}>
        {listings.isError && <div className="p-5"><RequestError message="Could not load listings." error={listings.error} onRetry={() => void listings.refetch()} /></div>}
        <div className="overflow-x-auto">
          <table className={tableClasses.table}>
            <thead className={tableClasses.head}>
              <tr>
                <th className={tableClasses.th}>Listing</th>
                <th className={tableClasses.th}>Seller</th>
                <th className={tableClasses.th}>Status</th>
                <th className={tableClasses.th}>Price</th>
                <th className={tableClasses.th}>Actions</th>
              </tr>
            </thead>
            <tbody className={tableClasses.body}>
              {rows.map((listing) => (
                <tr key={listing.id} className="align-top">
                  <td className={tableClasses.td}>
                    <p className="max-w-64 truncate font-semibold text-ink-900">{listing.title}</p>
                    <p className="mt-0.5 text-xs text-ink-700/50">#{listing.id} · {listing.category?.name ?? 'Uncategorised'}</p>
                  </td>
                  <td className={tableClasses.td}>{listing.seller?.store_name ?? '—'}</td>
                  <td className={tableClasses.td}><StatusBadge status={listing.status} /></td>
                  <td className={`${tableClasses.td} price`}>
                    {listing.auction
                      ? formatMinor(listing.auction.buy_now_price_minor ?? listing.auction.current_price_minor, listing.currency)
                      : '—'}
                  </td>
                  <td className={tableClasses.td}>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" className="btn-ghost text-xs" onClick={() => setEditing(listing)}>
                        Edit
                      </button>
                      {listing.status === 'pending_review' && (
                        <>
                          <button
                            type="button"
                            className="btn-ghost text-xs"
                            onClick={() => moderate.mutate({ id: listing.id, action: 'approve', note: 'Approved by administrator.' })}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="btn-ghost text-xs text-red-700"
                            onClick={() => moderate.mutate({ id: listing.id, action: 'reject', note: 'Rejected by administrator.' })}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button type="button" className="btn-ghost text-xs text-red-700" onClick={() => setDeleting(listing)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td className={tableClasses.td} colSpan={5}>No listings match these filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 pt-16">
          <div className="w-full max-w-2xl rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-lift)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-brass-600">Listing #{editing.id}</p>
                <h2 className="font-display mt-1 text-xl text-ink-900">Edit listing</h2>
              </div>
              <button type="button" className="btn-ghost text-sm" onClick={() => setEditing(null)}>Close</button>
            </div>
            <form
              className="mt-4 grid gap-4 sm:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const categoryId = Number(form.get('category_id'));

                save.mutate({
                  id: editing.id,
                  payload: {
                    title: String(form.get('title') ?? ''),
                    description: String(form.get('description') ?? ''),
                    ...(Number.isFinite(categoryId) && categoryId > 0 ? { category_id: categoryId } : {}),
                    status: String(form.get('status') ?? ''),
                    shipping_cost_minor: Math.round(Number(form.get('shipping_cost') ?? 0) * 100),
                    returns_accepted: form.get('returns_accepted') === 'on',
                    return_days: Number(form.get('return_days') ?? 30),
                    buy_now_price_minor: form.get('buy_now_price') ? Math.round(Number(form.get('buy_now_price')) * 100) : null,
                    allow_offers: form.get('allow_offers') === 'on',
                  },
                });
              }}
            >
              <Field label="Title" name="title"><Input id="title" name="title" defaultValue={editing.title} required /></Field>
              <Field label="Status" name="status">
                <select id="status" name="status" defaultValue={editing.status} className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm">
                  {statuses.filter(Boolean).map((option) => <option key={option} value={option}>{option.replaceAll('_', ' ')}</option>)}
                </select>
              </Field>
              <Field label="Category" name="category_id">
                <select id="category_id" name="category_id" defaultValue={editing.category?.id ?? ''} className="min-h-11 rounded-xl border border-cream-300 bg-white px-3 text-sm">
                  {(categories.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </Field>
              <Field label="Shipping (CAD)" name="shipping_cost">
                <Input id="shipping_cost" name="shipping_cost" type="number" min="0" step="0.01" defaultValue={(editing.shipping_cost_minor / 100).toFixed(2)} />
              </Field>
              <Field label="Buy It Now (CAD)" name="buy_now_price">
                <Input id="buy_now_price" name="buy_now_price" type="number" min="0" step="0.01" defaultValue={editing.auction?.buy_now_price_minor ? (editing.auction.buy_now_price_minor / 100).toFixed(2) : ''} />
              </Field>
              <Field label="Return window (days)" name="return_days">
                <Input id="return_days" name="return_days" type="number" min="1" max="365" defaultValue={editing.return_days ?? 30} />
              </Field>
              <div className="flex items-center gap-5 text-sm text-ink-800">
                <label className="flex items-center gap-2"><input type="checkbox" name="returns_accepted" defaultChecked={editing.returns_accepted} /> Accept returns</label>
                <label className="flex items-center gap-2"><input type="checkbox" name="allow_offers" defaultChecked={editing.auction?.allow_offers ?? true} /> Allow offers</label>
              </div>
              <div className="sm:col-span-2">
                <Field label="Description" name="description"><Textarea id="description" name="description" defaultValue={editing.description} rows={5} /></Field>
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit" isLoading={save.isPending}>Save listing</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Remove listing"
          description={`Remove “${deleting.title}” from the marketplace? The record is kept for audit.`}
          confirmLabel="Remove"
          tone="danger"
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id)}
          isLoading={remove.isPending}
        >
          <Field label="Reason" name="delete_reason">
            <Input id="delete_reason" name="delete_reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Policy reason recorded in the audit log" />
          </Field>
        </ConfirmDialog>
      )}
    </div>
  );
}
