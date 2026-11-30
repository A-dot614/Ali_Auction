import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { RequestError } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { PageHeader, SectionCard, tableClasses } from '../../components/dashboard/DashboardUI';
import { isApiClientError } from '../../services/api/client';
import { adminApi } from '../../services/api/endpoints';
import type { AdminCategory } from '../../types/api';

type Draft = { name: string; slug: string; description: string; sort_order: string; is_active: boolean };

const emptyDraft: Draft = { name: '', slug: '', description: '', sort_order: '0', is_active: true };

export default function AdminCategoriesPage() {
  usePageMeta({ title: 'Categories', description: 'Create and organise marketplace departments.', path: '/admin/categories' });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);

  const categories = useQuery({ queryKey: ['admin', 'categories'], queryFn: adminApi.categories });

  const save = useMutation({
    mutationFn: () =>
      editing
        ? adminApi.updateCategory(editing.id, {
            name: draft.name,
            slug: draft.slug || undefined,
            description: draft.description || null,
            sort_order: Number(draft.sort_order) || 0,
            is_active: draft.is_active,
          })
        : adminApi.createCategory({
            name: draft.name,
            slug: draft.slug || undefined,
            description: draft.description || null,
            sort_order: Number(draft.sort_order) || 0,
            is_active: draft.is_active,
          }),
    onSuccess: async () => {
      toast.success(editing ? 'Category updated.' : 'Category created.');
      setEditing(null);
      setCreating(false);
      setDraft(emptyDraft);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not save this category.'),
  });

  const remove = useMutation({
    mutationFn: (id: number) => adminApi.deleteCategory(id),
    onSuccess: async () => {
      toast.success('Category removed.');
      setDeleting(null);
      await queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not remove this category.'),
  });

  const openCreate = () => {
    setEditing(null);
    setDraft(emptyDraft);
    setCreating(true);
  };

  const openEdit = (category: AdminCategory) => {
    setCreating(false);
    setEditing(category);
    setDraft({
      name: category.name,
      slug: category.slug,
      description: category.description ?? '',
      sort_order: String(category.sort_order),
      is_active: category.is_active,
    });
  };

  const formOpen = creating || editing !== null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="Departments power navigation, search filters and the storefront. Keep them tidy and ordered."
        actions={<Button onClick={openCreate}>New category</Button>}
      />

      <SectionCard title="All categories" padded={false}>
        {categories.isError && (
          <div className="p-5">
            <RequestError message="Could not load categories." error={categories.error} onRetry={() => void categories.refetch()} />
          </div>
        )}
        <div className="overflow-x-auto">
          <table className={tableClasses.table}>
            <thead className={tableClasses.head}>
              <tr>
                <th className={tableClasses.th}>Name</th>
                <th className={tableClasses.th}>Slug</th>
                <th className={tableClasses.th}>Listings</th>
                <th className={tableClasses.th}>Sort</th>
                <th className={tableClasses.th}>Active</th>
                <th className={tableClasses.th}>Actions</th>
              </tr>
            </thead>
            <tbody className={tableClasses.body}>
              {(categories.data ?? []).map((category) => (
                <tr key={category.id}>
                  <td className={tableClasses.td}>
                    <p className="font-semibold text-ink-900">{category.name}</p>
                    {category.description && <p className="mt-0.5 max-w-72 truncate text-xs text-ink-700/50">{category.description}</p>}
                  </td>
                  <td className={tableClasses.td}>{category.slug}</td>
                  <td className={tableClasses.td}>{category.listings_count}</td>
                  <td className={tableClasses.td}>{category.sort_order}</td>
                  <td className={tableClasses.td}>{category.is_active ? 'Yes' : 'No'}</td>
                  <td className={tableClasses.td}>
                    <div className="flex gap-1.5">
                      <button type="button" className="btn-ghost text-xs" onClick={() => openEdit(category)}>Edit</button>
                      <button type="button" className="btn-ghost text-xs text-red-700" onClick={() => setDeleting(category)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {(categories.data ?? []).length === 0 && (
                <tr><td className={tableClasses.td} colSpan={6}>No categories yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/50 p-4 pt-16">
          <div className="w-full max-w-xl rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-lift)]">
            <h2 className="font-display text-xl text-ink-900">{editing ? 'Edit category' : 'New category'}</h2>
            <form
              className="mt-4 grid gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                save.mutate();
              }}
            >
              <Field label="Name" name="category_name">
                <Input id="category_name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
              </Field>
              <Field label="Slug" name="category_slug" hint="Leave blank to generate from the name.">
                <Input id="category_slug" value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} />
              </Field>
              <Field label="Description" name="category_description">
                <Textarea id="category_description" rows={3} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Sort order" name="category_sort">
                  <Input id="category_sort" type="number" min="0" value={draft.sort_order} onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })} />
                </Field>
                <label className="mt-6 flex items-center gap-2 text-sm text-ink-800">
                  <input type="checkbox" checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} />
                  Visible in navigation
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="secondary" onClick={() => { setCreating(false); setEditing(null); }}>Cancel</Button>
                <Button type="submit" isLoading={save.isPending}>Save category</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          open
          title="Delete category"
          description={`Delete “${deleting.name}”? Categories with listings cannot be deleted.`}
          confirmLabel="Delete"
          tone="danger"
          isLoading={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id)}
        />
      )}
    </div>
  );
}
