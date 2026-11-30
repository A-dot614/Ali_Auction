import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { EmptyState, RequestError, Spinner, StatusBadge } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import {
  FilterChips,
  PageHeader,
  Pagination,
  SectionCard,
  StatCard,
  tableClasses,
} from '../../components/dashboard/DashboardUI';
import { DashboardIcons } from '../../components/dashboard/DashboardIcons';
import { catalogueApi, sellerApi } from '../../services/api/endpoints';
import { formatMinor } from '../../utils/format';
import type { Category } from '../../types/api';

export function SellerListingsPage() {
  useDocumentTitle('My listings');
  const queryClient = useQueryClient();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const listings = useQuery({
    queryKey: ['seller', 'listings', page, status],
    queryFn: () => sellerApi.listings({ page, status, per_page: 20 }),
  });

  const submit = useMutation({
    mutationFn: (listingId: number) => sellerApi.submitForReview(listingId),
    onSuccess: async () => {
      toast.success('Listing submitted for review.');
      await queryClient.invalidateQueries({ queryKey: ['seller', 'listings'] });
      await queryClient.invalidateQueries({ queryKey: ['seller', 'dashboard'] });
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Unable to submit this listing.'),
  });

  const rows = listings.data?.data ?? [];
  const counts = {
    published: rows.filter((listing) => listing.status === 'published').length,
    review: rows.filter((listing) => listing.status === 'pending_review').length,
    draft: rows.filter((listing) => ['draft', 'rejected'].includes(listing.status)).length,
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Catalogue"
        title="My listings"
        description="Create, edit and submit listings. Published rows show on the storefront immediately."
        actions={
          <>
            <Link
              to="/seller/onboarding"
              className="inline-flex min-h-10 items-center rounded-xl border border-cream-300 bg-white px-4 text-sm font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800"
            >
              Seller setup
            </Link>
            <Link
              to="/seller/listings/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-brand-700 px-4 text-sm font-semibold text-cream-50 transition hover:bg-brand-800"
            >
              New listing
              <DashboardIcons.arrow className="size-4" />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard compact label="Published" value={counts.published} icon="listings" />
        <StatCard compact label="Pending review" value={counts.review} icon="clock" tone={counts.review ? 'brass' : 'ink'} />
        <StatCard compact label="Drafts & rejected" value={counts.draft} icon="audit" tone={counts.draft ? 'danger' : 'ink'} />
      </div>

      <FilterChips
        value={status}
        onChange={(value) => {
          setStatus(value);
          setPage(1);
        }}
        options={[
          { value: '', label: 'All', count: rows.length },
          { value: 'published', label: 'Published' },
          { value: 'pending_review', label: 'In review' },
          { value: 'draft', label: 'Drafts' },
          { value: 'rejected', label: 'Rejected' },
        ]}
      />

      {listings.isPending && <Spinner label="Loading listings" />}
      {listings.isError && (
        <RequestError
          error={listings.error}
          message="Could not load your listings."
          onRetry={() => void listings.refetch()}
        />
      )}
      {listings.isSuccess && rows.length === 0 && (
        <EmptyState title="No listings yet">
          {status ? 'Try another status filter.' : 'Create your first listing to start selling.'}
        </EmptyState>
      )}
      {listings.isSuccess && rows.length > 0 && (
        <SectionCard padded={false}>
          <div className={tableClasses.wrap}>
            <table className={tableClasses.table}>
              <thead className={tableClasses.head}>
                <tr>
                  <th className={tableClasses.th}>Listing</th>
                  <th className={tableClasses.th}>Status</th>
                  <th className={tableClasses.th}>Auction</th>
                  <th className={tableClasses.th}>Created</th>
                  <th className={`${tableClasses.th} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className={tableClasses.body}>
                {rows.map((listing) => (
                  <tr key={listing.id} className="transition hover:bg-cream-50/60">
                    <td className={tableClasses.td}>
                      <div className="flex items-center gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-cream-100">
                          {listing.images?.[0]?.url ? (
                            <img
                              src={listing.images[0].url}
                              alt=""
                              className="size-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <DashboardIcons.listings className="size-5 text-ink-700/30" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <Link
                            to={`/listings/${listing.slug}`}
                            className="block max-w-[320px] truncate font-semibold text-ink-900 hover:text-brand-700"
                          >
                            {listing.title}
                          </Link>
                          <p className="mt-0.5 text-[11px] text-ink-700/45">
                            #{listing.id} · {listing.category?.name ?? 'Uncategorised'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className={tableClasses.td}>
                      <StatusBadge status={listing.status} />
                    </td>
                    <td className={tableClasses.td}>
                      {listing.auction ? (
                        <>
                          <p className="price text-sm font-semibold text-ink-900">
                            {formatMinor(listing.auction.current_price_minor, listing.auction.currency)}
                          </p>
                          <p className="text-[10px] text-ink-700/40">{listing.auction.status.replaceAll('_', ' ')}</p>
                        </>
                      ) : (
                        <span className="text-xs text-ink-700/40">No auction</span>
                      )}
                    </td>
                    <td className={`${tableClasses.td} whitespace-nowrap text-xs text-ink-700/50`}>
                      {new Date(listing.created_at).toLocaleDateString('en-CA')}
                    </td>
                    <td className={`${tableClasses.td} text-right`}>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <Link
                          to={`/seller/listings/${listing.id}/edit`}
                          className="inline-flex min-h-9 items-center rounded-lg border border-cream-300 px-3 text-xs font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
                        >
                          Edit
                        </Link>
                        <Button
                          type="button"
                          variant="secondary"
                          className="min-h-9 px-3 text-xs"
                          isLoading={submit.isPending && submit.variables === listing.id}
                          disabled={listing.status === 'pending_review' || listing.status === 'published'}
                          onClick={() => submit.mutate(listing.id)}
                        >
                          Submit for review
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            lastPage={listings.data.meta.pagination?.last_page ?? 1}
            total={listings.data.meta.pagination?.total}
            onChange={setPage}
          />
        </SectionCard>
      )}
    </div>
  );
}

function toLocalDatetime(offsetHours: number): string {
  const date = new Date(Date.now() + offsetHours * 3_600_000);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());

  return date.toISOString().slice(0, 16);
}

export function NewListingPage() {
  useDocumentTitle('New listing');
  const queryClient = useQueryClient();
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => catalogueApi.categories(signal),
  });

  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [condition, setCondition] = useState('good');
  const [startingPrice, setStartingPrice] = useState('');
  const [reservePrice, setReservePrice] = useState('');
  const [startsAt, setStartsAt] = useState(() => toLocalDatetime(1));
  const [endsAt, setEndsAt] = useState(() => toLocalDatetime(72));
  const [images, setImages] = useState<File[]>([]);
  const [shippingAvailable, setShippingAvailable] = useState(true);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [shippingCost, setShippingCost] = useState('0');
  const [buyNowPrice, setBuyNowPrice] = useState('');
  const [allowOffers, setAllowOffers] = useState(true);
  const [shippingService, setShippingService] = useState('Canada Post Expedited');
  const [shippingDays, setShippingDays] = useState('3');
  const [returnsAccepted, setReturnsAccepted] = useState(true);
  const [returnDays, setReturnDays] = useState('30');
  const [returnPolicy, setReturnPolicy] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [profileRequired, setProfileRequired] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      sellerApi.createListing({
        category_id: Number(categoryId),
        title,
        description,
        condition,
        starting_price_minor: Math.round(Number(startingPrice) * 100),
        ...(reservePrice
          ? { reserve_price_minor: Math.round(Number(reservePrice) * 100) }
          : {}),
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
        shipping_available: shippingAvailable,
        pickup_available: pickupAvailable,
        shipping_cost_minor: Math.round(Number(shippingCost) * 100),
        ...(buyNowPrice ? { buy_now_price_minor: Math.round(Number(buyNowPrice) * 100) } : {}),
        allow_offers: allowOffers,
        shipping_service: shippingService || undefined,
        ...(shippingDays ? { shipping_days: Number(shippingDays) } : {}),
        returns_accepted: returnsAccepted,
        ...(returnsAccepted ? { return_days: Number(returnDays) } : {}),
        ...(returnPolicy ? { return_policy: returnPolicy } : {}),
        images,
        submit_for_review: true,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['listings', 'mine'] });
      setCategoryId('');
      setTitle('');
      setDescription('');
      setStartingPrice('');
      setReservePrice('');
      setImages([]);
      setError(null);
      setProfileRequired(false);
    },
    onError: (error: unknown) => {
      const clientError = isApiClientError(error) ? error : null;

      setError(clientError?.message ?? 'Unable to create your listing.');
      setProfileRequired(
        Boolean(clientError && ['SELLER_PROFILE_REQUIRED', 'SELLER_PROFILE_NOT_FOUND'].includes(clientError.code)),
      );
    },
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (images.length === 0) {
      setError('Add at least one image.');
      return;
    }

    mutation.mutate();
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/seller/listings" className="text-sm font-medium text-brand-700 hover:underline">
        ← My listings
      </Link>
      <h1 className="mt-4 font-display text-3xl leading-tight text-ink-900">New listing</h1>
      <p className="mt-1 text-sm text-ink-700/55">
        Create a listing and its auction. An administrator will review it before publishing.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4 surface p-6">
        <Field label="Category" name="category_id">
          <select
            id="category_id"
            name="category_id"
            required
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="min-h-11 rounded-lg border border-cream-300 bg-white px-3 text-sm"
          >
            <option value="">Select a category</option>
            {categories.data?.map((category: Category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Title" name="title">
          <Input id="title" name="title" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>

        <Field label="Description" name="description">
          <Textarea id="description" name="description" required maxLength={10000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Condition" name="condition">
            <Input id="condition" name="condition" value={condition} onChange={(e) => setCondition(e.target.value)} />
          </Field>
          <Field label="Starting price (CAD)" name="starting_price">
            <Input id="starting_price" name="starting_price" type="number" step="0.01" min="0.01" required value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} />
          </Field>
          <Field label="Reserve price (optional)" name="reserve_price">
            <Input id="reserve_price" name="reserve_price" type="number" step="0.01" min="0.01" value={reservePrice} onChange={(e) => setReservePrice(e.target.value)} />
          </Field>
          <Field label="Shipping cost (CAD)" name="shipping_cost">
            <Input id="shipping_cost" name="shipping_cost" type="number" step="0.01" min="0" value={shippingCost} onChange={(e) => setShippingCost(e.target.value)} />
          </Field>
          <Field label="Buy It Now price (optional)" name="buy_now_price" hint="Buyers can skip bidding at this price.">
            <Input id="buy_now_price" name="buy_now_price" type="number" step="0.01" min="0.01" value={buyNowPrice} onChange={(e) => setBuyNowPrice(e.target.value)} />
          </Field>
          <Field label="Shipping service" name="shipping_service">
            <Input id="shipping_service" name="shipping_service" value={shippingService} onChange={(e) => setShippingService(e.target.value)} />
          </Field>
          <Field label="Delivery estimate (days)" name="shipping_days">
            <Input id="shipping_days" name="shipping_days" type="number" min="1" max="60" value={shippingDays} onChange={(e) => setShippingDays(e.target.value)} />
          </Field>
          <Field label="Return window (days)" name="return_days">
            <Input id="return_days" name="return_days" type="number" min="1" max="365" value={returnDays} onChange={(e) => setReturnDays(e.target.value)} disabled={!returnsAccepted} />
          </Field>
          <Field label="Starts at" name="starts_at">
            <Input id="starts_at" name="starts_at" type="datetime-local" required value={startsAt} onChange={(e) => setStartsAt(e.target.value)} />
          </Field>
          <Field label="Ends at" name="ends_at">
            <Input id="ends_at" name="ends_at" type="datetime-local" required value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
          </Field>
        </div>

        <div className="flex flex-wrap gap-5 text-sm text-ink-800">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={allowOffers} onChange={(e) => setAllowOffers(e.target.checked)} />
            Accept Best Offers
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={returnsAccepted} onChange={(e) => setReturnsAccepted(e.target.checked)} />
            Accept returns
          </label>
        </div>

        <Field label="Return policy notes (optional)" name="return_policy">
          <Textarea id="return_policy" name="return_policy" rows={2} maxLength={2000} value={returnPolicy} onChange={(e) => setReturnPolicy(e.target.value)} disabled={!returnsAccepted} />
        </Field>

        <Field label="Images (up to 8)" name="images" hint="JPG, PNG or WebP, up to 5 MB each.">
          <input
            id="images"
            name="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            required
            onChange={(event) => setImages(Array.from(event.target.files ?? []))}
            className="block w-full text-sm text-ink-700/70 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-brand-700"
          />
        </Field>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-ink-800">
            <input
              type="checkbox"
              checked={shippingAvailable}
              onChange={(e) => setShippingAvailable(e.target.checked)}
              className="size-4 rounded border-slate-300"
            />
            Shipping available
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-800">
            <input
              type="checkbox"
              checked={pickupAvailable}
              onChange={(e) => setPickupAvailable(e.target.checked)}
              className="size-4 rounded border-slate-300"
            />
            Pickup available
          </label>
        </div>

        {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
        {profileRequired && (
          <p className="text-sm text-ink-800">
            <Link to="/seller/onboarding" className="font-semibold text-brand-700 underline">
              Complete seller onboarding
            </Link>{' '}
            before creating a listing.
          </p>
        )}

        <Button type="submit" isLoading={mutation.isPending}>
          Create listing
        </Button>
        {mutation.isSuccess && (
          <p className="text-sm font-medium text-emerald-700" role="status">
            Listing created and submitted for review.
          </p>
        )}
      </form>
    </div>
  );
}
