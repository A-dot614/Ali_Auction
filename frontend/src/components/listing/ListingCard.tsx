import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuctionCountdown } from '../auction/AuctionCountdown';
import type { Auction } from '../../types/api';

function formatMoney(minor: number, currency: string) {
  return (minor / 100).toLocaleString('en-CA', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function ListingCard({ auction }: { auction: Auction }) {
  const listing = auction.listing;
  const [imageFailed, setImageFailed] = useState(false);

  if (!listing) {
    return null;
  }

  const image = listing.images?.[0];
  const reserveWarning = auction.has_reserve && !auction.reserve_met && auction.is_open;
  const priceMinor = auction.current_price_minor || auction.starting_price_minor;

  return (
    <Link
      to={`/listings/${listing.slug}`}
      className="group surface surface-hover flex flex-col overflow-hidden"
    >
      <div className="media-frame relative aspect-[4/3]">
        {image && !imageFailed ? (
          <img
            src={image.url}
            alt={listing.title}
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
            className="size-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gradient-to-br from-cream-100 to-cream-200">
            <span className="font-display text-6xl text-brand-300">
              {listing.title.slice(0, 1).toUpperCase()}
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-900/35 via-ink-900/5 to-transparent opacity-0 transition duration-500 group-hover:opacity-100"
        />

        {listing.category && (
          <span className="absolute left-3 top-3 rounded-full bg-ink-900/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-50 backdrop-blur">
            {listing.category.name}
          </span>
        )}

        {auction.is_open ? (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cream-50/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-800 backdrop-blur">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-500 opacity-70" />
              <span className="relative inline-flex size-1.5 rounded-full bg-brand-600" />
            </span>
            Live
          </span>
        ) : (
          <span className="absolute right-3 top-3 rounded-full bg-ink-900/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-cream-50">
            Closed
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-display line-clamp-2 text-[17px] leading-snug text-ink-900 transition group-hover:text-brand-800">
            {listing.title}
          </h3>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-700/55">
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-3.5" aria-hidden="true">
              <path d="M10 17s5.5-4.6 5.5-8.4a5.5 5.5 0 1 0-11 0C4.5 12.4 10 17 10 17Z" strokeLinejoin="round" />
              <circle cx="10" cy="8.4" r="1.9" />
            </svg>
            {listing.location_city
              ? `${listing.location_city}, ${listing.location_province}`
              : 'Ships from Canada'}
            <span aria-hidden="true">·</span>
            {listing.shipping_available ? 'Shipping' : 'Pickup'}
          </p>
        </div>

        {reserveWarning && (
          <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-brass-200 bg-brass-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-brass-700">
            Reserve not met
          </p>
        )}

        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-cream-200 pt-3">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-700/45">
              Current bid
            </p>
            <p className="price font-display text-[22px] leading-tight text-ink-900">
              {formatMoney(priceMinor, auction.currency)}
            </p>
            <p className="text-[11px] text-ink-700/50">
              {auction.bid_count} {auction.bid_count === 1 ? 'bid' : 'bids'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-ink-700/45">
              {auction.is_open ? 'Time remaining' : 'Auction ended'}
            </p>
            <AuctionCountdown
              endsAt={auction.ends_at}
              serverTime={auction.server_time}
              isOpen={auction.is_open}
              compact
              variant="value"
            />
            <p className="text-[11px] text-ink-700/50">
              {auction.is_open ? 'Live now' : 'Closed'}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
}
