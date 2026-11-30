import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { usePageMeta } from '../../app/usePageMeta';
import { Button } from '../../components/ui/Button';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { EmptyState, RequestError } from '../../components/ui/Feedback';
import { CardSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { catalogueApi, sellerApi } from '../../services/api/endpoints';
import type { Listing } from '../../types/api';

type EditableListingFields = {
  title: string;
  description: string;
  condition: string;
  shippingCost: string;
  locationCity: string;
  locationProvince: string;
  shippingAvailable: boolean;
  pickupAvailable: boolean;
};

export default function ListingEditPage() {
  const { id = '' } = useParams();
  usePageMeta({ title: 'Edit listing', path: `/seller/listings/${id}/edit` });

  const queryClient = useQueryClient();
  const toast = useToast();
  const [overrides, setOverrides] = useState<Partial<EditableListingFields>>({});

  const listings = useQuery({
    queryKey: ['listings', 'mine', 'edit'],
    queryFn: () => catalogueApi.listings({ mine: 1, per_page: 100 }),
  });

  const listing: Listing | undefined = listings.data?.data.find(
    (item) => String(item.id) === id,
  );

  const values: EditableListingFields = {
    title: overrides.title ?? listing?.title ?? '',
    description: overrides.description ?? listing?.description ?? '',
    condition: overrides.condition ?? listing?.condition ?? '',
    shippingCost:
      overrides.shippingCost ??
      (listing ? (listing.shipping_cost_minor / 100).toFixed(2) : '0'),
    locationCity: overrides.locationCity ?? listing?.location_city ?? '',
    locationProvince: overrides.locationProvince ?? listing?.location_province ?? '',
    shippingAvailable: overrides.shippingAvailable ?? listing?.shipping_available ?? true,
    pickupAvailable: overrides.pickupAvailable ?? listing?.pickup_available ?? true,
  };

  function setField<K extends keyof EditableListingFields>(
    key: K,
    value: EditableListingFields[K],
  ) {
    setOverrides((current) => ({ ...current, [key]: value }));
  }

  const save = useMutation({
    mutationFn: () =>
      sellerApi.updateListing(id, {
        title: values.title,
        description: values.description,
        condition: values.condition,
        shipping_cost_minor: Math.round(Number(values.shippingCost) * 100),
        location_city: values.locationCity || null,
        location_province: values.locationProvince || null,
        shipping_available: values.shippingAvailable,
        pickup_available: values.pickupAvailable,
      }),
    onSuccess: async () => {
      setOverrides({});
      toast.success('Listing updated.');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['listings'] }),
        queryClient.invalidateQueries({ queryKey: ['listing', listing?.slug] }),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to update this listing.'),
  });

  const submit = useMutation({
    mutationFn: () => sellerApi.submitForReview(id),
    onSuccess: async () => {
      toast.success('Listing submitted for review.');
      await queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
    onError: (error: unknown) =>
      toast.error(
        isApiClientError(error) ? error.message : 'Unable to submit this listing for review.',
      ),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/seller/listings" className="text-sm font-medium text-brand-700 hover:underline">
        ← My listings
      </Link>
      <h1 className="mt-4 font-display text-3xl leading-tight text-ink-900">Edit listing</h1>

      {listings.isPending && <div className="mt-6"><CardSkeleton rows={3} /></div>}
      {listings.isError && (
        <div className="mt-6">
          <RequestError
            error={listings.error}
            message="Could not load your listings."
            onRetry={() => void listings.refetch()}
          />
        </div>
      )}
      {listings.isSuccess && !listing && (
        <div className="mt-6">
          <EmptyState title="Listing not found">
            This listing is not in your seller account.
          </EmptyState>
        </div>
      )}
      {listing && (
        <>
          <form
            onSubmit={handleSubmit}
            className="mt-6 flex flex-col gap-4 surface p-6"
          >
            <Field label="Title" name="title">
              <Input id="title" name="title" required maxLength={200} value={values.title} onChange={(e) => setField('title', e.target.value)} />
            </Field>
            <Field label="Description" name="description">
              <Textarea id="description" name="description" required maxLength={10000} value={values.description} onChange={(e) => setField('description', e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Condition" name="condition">
                <Input id="condition" name="condition" maxLength={40} value={values.condition} onChange={(e) => setField('condition', e.target.value)} />
              </Field>
              <Field label="Shipping cost (CAD)" name="shipping_cost">
                <Input
                  id="shipping_cost"
                  name="shipping_cost"
                  type="number"
                  min="0"
                  step="0.01"
                  value={values.shippingCost}
                  onChange={(e) => setField('shippingCost', e.target.value)}
                />
              </Field>
              <Field label="City" name="location_city">
                <Input id="location_city" name="location_city" value={values.locationCity} onChange={(e) => setField('locationCity', e.target.value)} />
              </Field>
              <Field label="Province code" name="location_province">
                <Input id="location_province" name="location_province" maxLength={2} value={values.locationProvince} onChange={(e) => setField('locationProvince', e.target.value.toUpperCase())} />
              </Field>
            </div>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={values.shippingAvailable}
                  onChange={(e) => setField('shippingAvailable', e.target.checked)}
                  className="size-4 rounded border-slate-300"
                />
                Shipping available
              </label>
              <label className="flex items-center gap-2 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={values.pickupAvailable}
                  onChange={(e) => setField('pickupAvailable', e.target.checked)}
                  className="size-4 rounded border-slate-300"
                />
                Pickup available
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" isLoading={save.isPending}>Save changes</Button>
              <Button
                type="button"
                variant="secondary"
                isLoading={submit.isPending}
                onClick={() => submit.mutate()}
              >
                Submit for review
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
