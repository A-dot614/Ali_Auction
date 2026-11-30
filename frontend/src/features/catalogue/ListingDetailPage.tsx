import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { AuctionCountdown } from '../../components/auction/AuctionCountdown';
import { BidForm } from '../../components/auction/BidForm';
import { WatchlistButton } from '../../components/auction/WatchlistButton';
import { formatMinor } from '../../utils/format';
import { EmptyState, RequestError, Spinner, StatusBadge } from '../../components/ui/Feedback';
import { Button } from '../../components/ui/Button';
import { Field, Input, Textarea } from '../../components/ui/Field';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { accountApi, biddingApi, catalogueApi, messagesApi, offersApi } from '../../services/api/endpoints';
import { useAuth } from '../auth/AuthContext';

function BuyNowPanel({ auctionId, price, currency }: { auctionId: number; price: number; currency: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const buyNow = useMutation({
    mutationFn: () => biddingApi.buyNow(auctionId),
    onSuccess: (order) => {
      toast.success('Item secured. Complete payment to finish checkout.');
      navigate(`/buyer/orders/${order.id}`);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Buy It Now is not available right now.'),
  });

  return (
    <div className="rounded-xl border border-brass-300 bg-brass-50/60 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-700">Buy It Now</p>
      <p className="font-display mt-1 text-2xl text-ink-900">{formatMinor(price, currency)}</p>
      <p className="mt-1 text-xs text-ink-700/60">Skip the bidding and secure this item immediately.</p>
      <Button type="button" className="mt-3 w-full" isLoading={buyNow.isPending} onClick={() => buyNow.mutate()}>
        Buy It Now
      </Button>
    </div>
  );
}

function OfferPanel({ auctionId, buyNowPrice, currency }: { auctionId: number; buyNowPrice: number | null; currency: string }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');

  const create = useMutation({
    mutationFn: () =>
      offersApi.create(auctionId, {
        amount_minor: Math.round(Number(amount) * 100),
        message: message.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success('Offer sent to the seller.');
      setOpen(false);
      setAmount('');
      setMessage('');
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not send your offer.'),
  });

  if (!open) {
    return (
      <button type="button" className="btn-outline mt-3 w-full" onClick={() => setOpen(true)}>
        Make an offer
      </button>
    );
  }

  return (
    <form
      className="mt-3 flex flex-col gap-3 rounded-xl border border-cream-300 bg-cream-50 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (Number(amount) > 0) {
          create.mutate();
        }
      }}
    >
      <Field label="Your offer (CAD)" name="offer_amount" hint={buyNowPrice ? `Buy It Now is ${formatMinor(buyNowPrice, currency)}.` : undefined}>
        <Input
          id="offer_amount"
          type="number"
          min="1"
          step="0.01"
          required
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </Field>
      <Field label="Message to seller (optional)" name="offer_message">
        <Textarea
          id="offer_message"
          rows={2}
          maxLength={1000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </Field>
      <div className="flex gap-2">
        <Button type="submit" isLoading={create.isPending}>Send offer</Button>
        <button type="button" className="btn-ghost text-sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

function ContactSeller({ listingId }: { listingId: number }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState('');

  const send = useMutation({
    mutationFn: () => messagesApi.start(listingId, body.trim()),
    onSuccess: () => {
      toast.success('Message sent. Continue the thread under Messages.');
      setOpen(false);
      setBody('');
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not send your message.'),
  });

  if (!open) {
    return (
      <button type="button" className="btn-ghost mt-2 text-sm" onClick={() => setOpen(true)}>
        Message the seller
      </button>
    );
  }

  return (
    <form
      className="mt-3 flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (body.trim()) {
          send.mutate();
        }
      }}
    >
      <textarea
        aria-label="Message to seller"
        rows={3}
        required
        maxLength={4000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Ask about condition, shipping or pickup…"
        className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
      />
      <div className="flex gap-2">
        <Button type="submit" isLoading={send.isPending}>Send message</Button>
        <button type="button" className="btn-ghost text-sm" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}

export function ListingDetailPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const recordedView = useRef<number | null>(null);
  const listing = useQuery({
    queryKey: ['listing', slug],
    queryFn: ({ signal }) => catalogueApi.listing(slug, signal),
  });

  const auctionId = listing.data?.auction?.id;

  const auction = useQuery({
    queryKey: ['auction', auctionId],
    queryFn: ({ signal }) => catalogueApi.auction(auctionId!, signal),
    enabled: auctionId !== undefined,
    refetchInterval: 10_000,
  });

  const bids = useQuery({
    queryKey: ['bids', auctionId],
    queryFn: ({ signal }) => catalogueApi.bids(auctionId!, signal),
    enabled: auctionId !== undefined,
    refetchInterval: 10_000,
  });

  useEffect(() => {
    if (!user || auctionId === undefined || recordedView.current === auctionId) {
      return;
    }

    recordedView.current = auctionId;
    // Recently viewed is a convenience feature; a failure must not break the listing page.
    void accountApi.recordRecentlyViewed(auctionId).catch(() => {
      recordedView.current = null;
    });
  }, [auctionId, user]);

  useDocumentTitle(listing.data?.title ?? 'Listing');

  const images = listing.data?.images ?? [];

  useEffect(() => {
    if (!lightboxOpen) {
      return;
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowRight' && images.length > 1) {
        setSelectedImage((current) => (current + 1) % images.length);
      } else if (event.key === 'ArrowLeft' && images.length > 1) {
        setSelectedImage((current) => (current - 1 + images.length) % images.length);
      }
    };

    document.addEventListener('keydown', handleKey);

    return () => document.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, images.length]);

  if (listing.isPending) {
    return <Spinner label="Loading listing" />;
  }

  if (listing.isError) {
    return (
      <RequestError
        error={listing.error}
        message="This listing could not be loaded."
        onRetry={() => void listing.refetch()}
      />
    );
  }

  const item = listing.data;
  const currentAuction = auction.data ?? item.auction;

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-ink-700/50">
        <Link to="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/search" className="transition hover:text-brand-700">
          Auctions
        </Link>
        {item.category && (
          <>
            <span aria-hidden="true">/</span>
            <Link
              to={`/search?category=${encodeURIComponent(item.category.slug)}`}
              className="transition hover:text-brand-700"
            >
              {item.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <section className="flex flex-col gap-6">
          <div className="surface media-frame group relative overflow-hidden p-2 sm:p-3">
            {item.images?.[selectedImage] ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Inspect photo full size"
                className="relative block w-full cursor-zoom-in overflow-hidden rounded-xl"
              >
                <img
                  src={item.images[selectedImage].url}
                  alt={item.title}
                  className="aspect-[4/3] w-full rounded-xl bg-cream-100 object-contain transition duration-500 group-hover:scale-[1.015]"
                />
                <span className="chip pointer-events-none absolute bottom-3 right-3 opacity-0 transition group-hover:opacity-100">
                  Zoom photo
                </span>
              </button>
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-cream-100 text-sm text-ink-700/40">
                No image available
              </div>
            )}
          </div>

          {lightboxOpen && item.images?.[selectedImage] && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${item.title} gallery`}
              className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/90 p-4 backdrop-blur-sm"
              onClick={() => setLightboxOpen(false)}
            >
              <div
                className="relative flex max-h-[90vh] max-w-5xl flex-col items-center gap-4"
                onClick={(event) => event.stopPropagation()}
              >
                <img
                  src={item.images[selectedImage].url}
                  alt={item.title}
                  className="max-h-[78vh] w-auto rounded-2xl border border-white/10 bg-ink-900 object-contain shadow-2xl"
                />
                <div className="flex items-center gap-3">
                  {item.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedImage((current) => (current - 1 + item.images.length) % item.images.length)
                        }
                        className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-cream-50 transition hover:bg-white/20"
                      >
                        ← Previous
                      </button>
                      <span className="price text-xs text-cream-100/70">
                        {selectedImage + 1} / {item.images.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedImage((current) => (current + 1) % item.images.length)}
                        className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-cream-50 transition hover:bg-white/20"
                      >
                        Next →
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    className="rounded-full bg-brass-400 px-4 py-2 text-xs font-bold text-ink-900 transition hover:bg-brass-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

          {item.images && item.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {item.images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  aria-label={`View image ${index + 1}`}
                  aria-pressed={selectedImage === index}
                  onClick={() => setSelectedImage(index)}
                  className={`media-frame size-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    selectedImage === index
                      ? 'border-brass-400'
                      : 'border-transparent hover:border-cream-300'
                  }`}
                >
                  <img
                    src={image.url}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="surface p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-xl text-ink-900">About this lot</h2>
              <span aria-hidden="true" className="h-px flex-1 bg-cream-200" />
            </div>
            <p className="mt-4 whitespace-pre-wrap text-[15px] leading-7 text-ink-800/75">
              {item.description}
            </p>

            <dl className="mt-8 grid gap-x-6 gap-y-4 border-t border-cream-200 pt-6 text-sm sm:grid-cols-2">
              {[
                { label: 'Condition', value: item.condition ? <span className="capitalize">{item.condition}</span> : '—' },
                { label: 'Department', value: item.category?.name ?? '—' },
                {
                  label: 'Location',
                  value:
                    [item.location_city, item.location_province].filter(Boolean).join(', ') ||
                    'Not specified',
                },
                {
                  label: 'Shipping',
                  value: item.shipping_available
                    ? formatMinor(item.shipping_cost_minor, item.currency)
                    : 'Pickup only',
                },
              ].map((row) => (
                <div key={row.label} className="flex flex-col gap-1">
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">
                    {row.label}
                  </dt>
                  <dd className="font-medium text-ink-900">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {currentAuction && (
            <div className="surface p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl text-ink-900">Bid history</h3>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-700/40">
                  Latest 10
                </span>
              </div>
              {bids.isPending && <Spinner label="Loading bids" />}
              {bids.data && bids.data.length === 0 && (
                <EmptyState title="No bids yet">Be the first to bid.</EmptyState>
              )}
              {bids.data && bids.data.length > 0 && (
                <ul className="mt-4 divide-y divide-cream-200">
                  {bids.data.slice(0, 10).map((bid) => (
                    <li key={bid.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <span className="flex items-center gap-2 text-ink-800/80">
                        <span className="inline-flex size-6 items-center justify-center rounded-full bg-cream-100 text-[10px] font-bold uppercase text-brand-700">
                          {bid.bidder.display_name.slice(0, 1)}
                        </span>
                        {bid.bidder.display_name}
                        {bid.is_mine && (
                          <span className="rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700">
                            you
                          </span>
                        )}
                        {bid.bid_type === 'proxy' && (
                          <span className="text-[10px] uppercase tracking-wide text-ink-700/40">
                            automatic
                          </span>
                        )}
                      </span>
                      <span className="price font-semibold text-ink-900">
                        {formatMinor(bid.amount_minor, bid.currency)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
          {auction.isError && (
            <RequestError
              error={auction.error}
              message="Could not load auction details."
              onRetry={() => void auction.refetch()}
            />
          )}
          {bids.isError && (
            <RequestError
              error={bids.error}
              message="Could not load bids."
              onRetry={() => void bids.refetch()}
            />
          )}

          <div className="surface overflow-hidden">
            <div className="border-b border-cream-200 px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-brass-600">Lot detail</p>
                <StatusBadge status={item.status} />
              </div>
              <h1 className="font-display mt-3 text-[26px] leading-tight text-ink-900">
                {item.title}
              </h1>

              {item.seller && (
                <div className="mt-4 flex items-center gap-2.5">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-cream-50">
                    {item.seller.store_name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-700/40">
                      Seller
                    </p>
                    <Link
                      to={`/sellers/${item.seller.store_slug}`}
                      className="text-sm font-semibold text-ink-900 transition hover:text-brand-700"
                    >
                      {item.seller.store_name}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {currentAuction && (
              <div className="bg-ink-900 px-6 py-5 text-cream-50">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-300">
                      Current bid
                    </p>
                    <p className="price font-display mt-1 text-4xl">
                      {formatMinor(currentAuction.current_price_minor, currentAuction.currency)}
                    </p>
                    <p className="mt-1 text-[11px] text-cream-100/50">
                      {currentAuction.bid_count}{' '}
                      {currentAuction.bid_count === 1 ? 'bid placed' : 'bids placed'}
                    </p>
                  </div>
                  <div className="text-right">
                    <AuctionCountdown
                      endsAt={currentAuction.ends_at}
                      serverTime={currentAuction.server_time}
                      isOpen={currentAuction.is_open}
                    />
                  </div>
                </div>

                {currentAuction.has_reserve && (
                  <p
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      currentAuction.reserve_met
                        ? 'bg-brand-400/15 text-brand-200'
                        : 'bg-brass-400/15 text-brass-200'
                    }`}
                  >
                    {currentAuction.reserve_met
                      ? 'Reserve price met'
                      : 'Reserve price not yet met'}
                  </p>
                )}
              </div>
            )}

            {currentAuction && (
              <div className="px-6 py-5">
                <WatchlistButton
                  auctionId={currentAuction.id}
                  isAuthenticated={user !== null}
                />
                <div className="mt-4 border-t border-cream-200 pt-5">
                  <BidForm auction={currentAuction} />

                  {currentAuction.is_open && currentAuction.buy_now_price_minor && user && (
                    <div className="mt-5">
                      <BuyNowPanel
                        auctionId={currentAuction.id}
                        price={currentAuction.buy_now_price_minor}
                        currency={currentAuction.currency}
                      />
                    </div>
                  )}

                  {currentAuction.is_open && currentAuction.allow_offers !== false && user && (
                    <OfferPanel
                      auctionId={currentAuction.id}
                      buyNowPrice={currentAuction.buy_now_price_minor ?? null}
                      currency={currentAuction.currency}
                    />
                  )}

                  {user && (
                    <ContactSeller listingId={item.id} />
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="surface p-5">
            <p className="eyebrow text-ink-700/40">Buyer protection</p>
            <ul className="mt-3 flex flex-col gap-2.5 text-[13px] text-ink-800/70">
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brass-400" />
                Secure CAD checkout when the hammer falls
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brass-400" />
                Dispute support on every order
              </li>
              <li className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brass-400" />
                Shipping or pickup arranged with the seller
              </li>
            </ul>

            <div className="mt-4 border-t border-cream-200 pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">Shipping & returns</p>
              <dl className="mt-2 flex flex-col gap-1.5 text-[13px] text-ink-800/70">
                <div className="flex justify-between gap-3">
                  <dt>Shipping</dt>
                  <dd className="text-right">{item.shipping_available ? formatMinor(item.shipping_cost_minor, item.currency) : 'Not offered'}</dd>
                </div>
                {item.shipping_service && (
                  <div className="flex justify-between gap-3">
                    <dt>Service</dt>
                    <dd className="text-right">{item.shipping_service}{item.shipping_days ? ` · ${item.shipping_days} days` : ''}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt>Returns</dt>
                  <dd className="text-right">
                    {item.returns_accepted ? `${item.return_days ?? 30}-day returns` : 'No returns'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
