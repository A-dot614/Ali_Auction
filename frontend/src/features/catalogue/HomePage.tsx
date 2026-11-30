import { useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { ListingCard } from '../../components/listing/ListingCard';
import { EmptyState, RequestError } from '../../components/ui/Feedback';
import { GridSkeleton } from '../../components/ui/Skeleton';
import { catalogueApi } from '../../services/api/endpoints';
import { CategoryArt, SellerStudioArt } from './landingArt';

function ShieldCheckIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 2.5 4 4.8v4.4c0 3.6 2.5 6.4 6 8.3 3.5-1.9 6-4.7 6-8.3V4.8L10 2.5Z" />
      <path d="m7.5 9.8 1.8 1.8 3.4-3.6" />
    </svg>
  );
}

function BadgeCheckIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m10 2.5 2 1.6 2.5-.2.9 2.4 2.1 1.3-.9 2.4.9 2.4-2.1 1.3-.9 2.4-2.5-.2-2 1.6-2-1.6-2.5.2-.9-2.4-2.1-1.3.9-2.4-.9-2.4 2.1-1.3.9-2.4 2.5.2 2-1.6Z" />
      <path d="m7.4 10 1.8 1.8 3.6-3.9" />
    </svg>
  );
}

function BoltIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.2 1.8 4 11h4.4l-.6 7.2L15 8.6h-4.4l.6-6.8Z" />
    </svg>
  );
}

function TruckIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 5h8.2v8.5H2.5V5Z" />
      <path d="M10.7 8h3.1l2.7 2.8v2.7h-5.8V8Z" />
      <circle cx="6" cy="15" r="1.7" />
      <circle cx="13.6" cy="15" r="1.7" />
    </svg>
  );
}

function UserPlusIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="8" cy="7" r="3" />
      <path d="M2.8 16.5c.6-2.7 2.7-4.3 5.2-4.3 1.3 0 2.5.4 3.4 1.2" />
      <path d="M15.5 11.5v5M13 14h5" />
    </svg>
  );
}

function GavelIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <g transform="rotate(-40 10 9)">
        <rect x="9" y="3" width="2" height="8" rx="1" />
        <rect x="5.5" y="2" width="9" height="3.6" rx="1.4" />
      </g>
      <path d="M4 17h12" />
      <path d="M6.5 14.5h7" />
    </svg>
  );
}

function PackageCheckIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M10 2.5 3.5 5.6v6.7L10 17.5l6.5-5.2V5.6L10 2.5Z" />
      <path d="M3.7 5.8 10 8.9l6.3-3.1M10 8.9v8.4" />
      <path d="m7.6 12.2 1.7 1.7 3.3-3.5" />
    </svg>
  );
}

function SearchIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13.5 13.5 3.5 3.5" />
    </svg>
  );
}

function ArrowRightIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

const trustItems = [
  {
    title: 'Buyer protection',
    description: 'Secure CAD checkout and a dispute process on every order.',
    icon: <ShieldCheckIcon className="size-5" />,
  },
  {
    title: 'Verified sellers',
    description: 'Stores and identities reviewed before they can list.',
    icon: <BadgeCheckIcon className="size-5" />,
  },
  {
    title: 'Real-time bidding',
    description: 'Instant bid updates, outbid alerts and proxy bidding.',
    icon: <BoltIcon className="size-5" />,
  },
  {
    title: 'Ships across Canada',
    description: 'Arrange delivery or local pickup with your seller.',
    icon: <TruckIcon className="size-5" />,
  },
];

const steps = [
  {
    title: 'Create your free account',
    description: 'Sign up in minutes and verify your email to start bidding or selling.',
    icon: <UserPlusIcon className="size-5" />,
  },
  {
    title: 'Find your lot and bid',
    description: 'Watch live auctions, follow items and let proxy bidding cap your spend.',
    icon: <GavelIcon className="size-5" />,
  },
  {
    title: 'Win, pay and get it',
    description: 'Check out securely at the hammer price, then arrange shipping or pickup.',
    icon: <PackageCheckIcon className="size-5" />,
  },
];

const buyerBenefits = [
  'Real-time bids with instant outbid alerts',
  'Proxy bidding with a hard spending cap',
  'Secure CAD checkout when you win',
  'Dispute support if an order goes wrong',
];

const sellerBenefits = [
  'Free to start — list in minutes with photos',
  'Reserve prices and scheduled auctions',
  'Tracked payouts straight to your account',
  'A verification badge that builds buyer trust',
];

const faqs = [
  {
    question: 'Is it free to bid?',
    answer:
      'Creating an account is free. When you win, you pay the hammer price plus any applicable fees and the shipping you arrange with the seller.',
  },
  {
    question: 'How does proxy bidding work?',
    answer:
      'Set your maximum bid and the system bids incrementally on your behalf, only as much as needed, up to your cap — you never overpay your limit.',
  },
  {
    question: 'When do I pay for a won item?',
    answer:
      'After an auction ends and you are the winning bidder, an order is created for you to check out securely online.',
  },
  {
    question: 'Can I trust the sellers?',
    answer:
      'Sellers complete verification before listing, and every purchase is backed by our dispute resolution process.',
  },
  {
    question: 'How do I start selling?',
    answer:
      'Create an account, set up your store and submit your first listings for review — you can be live the same day.',
  },
];

const heroCards = [
  {
    emoji: '🪙',
    eyebrow: 'Featured tonight',
    title: 'Rare Canadian coins',
    slug: 'collectibles-coins',
    price: 'from $25',
    live: true,
    liveNow: false,
  },
  {
    emoji: '🏒',
    eyebrow: 'Hockey memorabilia',
    title: 'Signed & authenticated',
    slug: 'sports-memorabilia',
    price: '',
    live: false,
    liveNow: true,
  },
  {
    emoji: '🎨',
    eyebrow: 'Local artists',
    title: 'Art & antiques',
    slug: 'art-prints',
    price: '',
    live: false,
    liveNow: false,
  },
  {
    emoji: '⌚',
    eyebrow: 'Luxury & more',
    title: 'Watches & jewellery',
    slug: 'fashion-jewellery',
    price: '',
    live: false,
    liveNow: false,
  },
];

export function HomePage() {
  useDocumentTitle('Canadian online auctions');
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  const auctions = useQuery({
    queryKey: ['auctions', 'live'],
    queryFn: ({ signal }) =>
      catalogueApi.auctions({ live: 1, sort: 'ending_soon', per_page: 8 }, signal),
    // Live cards show countdowns and prices; REST polling keeps them current.
    refetchInterval: 30_000,
  });

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => catalogueApi.categories(signal),
  });

  const liveCount = auctions.data?.meta.pagination?.total ?? auctions.data?.data.length ?? 0;

  const handleHeroSearch = (event: FormEvent) => {
    event.preventDefault();
    const query = term.trim();
    navigate(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  };

  return (
    <div className="flex flex-col">
      {/* Hero — black, gold and ember */}
      <section className="relative overflow-hidden bg-ink-900 text-cream-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_100%_at_0%_0%,rgb(249_115_22/0.28),transparent_58%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(85%_75%_at_100%_0%,rgb(250_204_21/0.18),transparent_62%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />

        <div className="relative px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
          <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] xl:gap-16">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brass-400/30 bg-brass-400/10 px-3 py-1.5 text-xs font-medium text-brass-200">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brass-400" />
                <span aria-hidden="true">🇨🇦</span>
                Proudly Canadian · Launched in Toronto
              </p>

              <h1 className="font-display mt-6 max-w-2xl text-[2.6rem] leading-[1.02] sm:text-[3rem] lg:text-[3.6rem]">
                Canada&rsquo;s rarest finds,
                <em className="not-italic text-brass-300"> under the hammer.</em>
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-7 text-cream-100/70">
                Live auctions of coins, cards, art and heirlooms from verified Canadian sellers —
                transparent increments, instant outbid alerts, CAD-native checkout.
              </p>

              <form
                onSubmit={handleHeroSearch}
                className="mt-8 flex w-full max-w-xl items-center gap-2 rounded-2xl bg-white p-2 shadow-[0_30px_60px_-34px_rgb(0_0_0/0.9)]"
              >
                <div className="relative min-w-0 flex-1">
                  <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-700/40" />
                  <input
                    aria-label="Search auctions"
                    type="search"
                    placeholder="What are you looking for?"
                    value={term}
                    onChange={(event) => setTerm(event.target.value)}
                    className="min-h-11 w-full rounded-xl border-0 bg-transparent pl-10 pr-3 text-sm text-ink-900 placeholder:text-ink-700/35 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brass-400 px-4 text-sm font-bold text-ink-900 transition hover:bg-brass-300"
                >
                  <SearchIcon className="size-4" />
                  <span className="hidden sm:inline">Search auctions</span>
                  <span className="sm:hidden">Search</span>
                </button>
              </form>

              <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-cream-100/70">
                <li className="flex items-center gap-2">
                  <ShieldCheckIcon className="size-4 text-brand-400" /> Buyer protection
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheckIcon className="size-4 text-brand-400" /> Verified sellers
                </li>
                <li className="flex items-center gap-2">
                  <TruckIcon className="size-4 text-brand-400" /> Canada Post · Purolator · UPS
                </li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] p-1.5 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3 rounded-xl bg-brass-400 px-4 py-2.5 text-ink-900">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em]">
                  Live floor
                </span>
                <span className="text-[11px] font-semibold">
                  {liveCount > 0 ? `${liveCount} lots open` : 'Doors open'}
                </span>
              </div>

              <div className="divide-y divide-white/10">
                {heroCards.map((card) => (
                  <Link
                    key={card.title}
                    to={`/search?category=${encodeURIComponent(card.slug)}`}
                    className="group flex items-center gap-4 px-4 py-4 transition hover:bg-white/[0.06]"
                  >
                    <img
                      src={`/categories/${card.slug}.jpg`}
                      alt=""
                      loading="lazy"
                      className="size-11 shrink-0 rounded-xl object-cover ring-1 ring-inset ring-white/10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brass-300">
                        {card.eyebrow}
                      </p>
                      <p className="mt-1 truncate text-sm font-medium text-white">{card.title}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      {card.price && (
                        <p className="price text-sm font-semibold text-brand-400">{card.price}</p>
                      )}
                      {card.live && (
                        <span className="mt-1 inline-flex rounded-full border border-brass-400/50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-brass-300">
                          Live
                        </span>
                      )}
                      {card.liveNow && (
                        <span className="text-[11px] font-semibold text-brand-400">Live now</span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>

              <Link
                to="/search"
                className="group m-1.5 flex items-center justify-center gap-2 rounded-xl bg-white/[0.06] px-4 py-3 text-[13px] font-semibold text-cream-50 transition hover:bg-white/10"
              >
                Enter the auction room
                <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Gold stat band */}
      <div className="bg-brass-400 text-ink-900">
        <dl className="grid grid-cols-2 gap-y-4 px-4 py-4 sm:grid-cols-4 sm:px-6">
          {[
            { label: 'Live lots today', value: liveCount > 0 ? String(liveCount) : 'Open' },
            { label: 'Verified sellers', value: 'Every store' },
            { label: 'Provinces served', value: 'Coast to coast' },
            { label: 'Checkout currency', value: 'CAD native' },
          ].map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-2 sm:justify-center">
              <dd className="text-sm font-bold uppercase tracking-[0.06em]">{stat.value}</dd>
              <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-900/60">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>

      {/* Trust strip */}
      <section aria-label="Why buy with confidence" className="border-b border-cream-200 bg-white/70">
        <div className="grid gap-y-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:py-10">
          {trustItems.map((item, index) => (
            <div
              key={item.title}
              className={`flex items-start gap-3.5 ${
                index > 0 ? 'lg:border-l lg:border-cream-200 lg:pl-6' : ''
              }`}
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-cream-200 bg-white text-brass-600">
                {item.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">{item.title}</p>
                <p className="mt-1 text-xs leading-5 text-ink-700/55">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Live auctions */}
      <section className="px-4 py-12 sm:px-6 lg:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-brand-600">Closing soon</p>
            <h2 className="font-display mt-2 text-3xl text-ink-900">Live auctions</h2>
          </div>
          <Link
            to="/search"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
          >
            View all lots
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        {auctions.isPending && <GridSkeleton count={4} />}
        {auctions.isError && (
          <RequestError
            error={auctions.error}
            message="Could not load live auctions."
            onRetry={() => void auctions.refetch()}
          />
        )}
        {auctions.isSuccess && auctions.data.data.length === 0 && (
          <EmptyState title="No live auctions right now">
            Check back soon or browse all listings.
          </EmptyState>
        )}
        {auctions.isSuccess && auctions.data.data.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
            {auctions.data.data.map((auction) => (
              <ListingCard key={auction.id} auction={auction} />
            ))}
          </div>
        )}
      </section>

      {/* Departments */}
      <section
        id="categories"
        className="scroll-mt-28 border-y border-cream-200 bg-cream-100/40 px-4 py-12 sm:px-6 lg:py-16"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-brand-600">Departments</p>
            <h2 className="font-display mt-2 text-3xl text-ink-900">Browse by category</h2>
          </div>
          <Link
            to="/categories"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
          >
            All departments
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        {categories.isPending && <GridSkeleton count={6} />}
        {categories.isError && (
          <RequestError
            error={categories.error}
            message="Could not load categories."
            onRetry={() => void categories.refetch()}
          />
        )}
        {categories.data && categories.data.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 2xl:grid-cols-8">
            {categories.data.map((category) => (
              <Link
                key={category.id}
                to={`/search?category=${encodeURIComponent(category.slug)}`}
                className="group surface surface-hover relative block overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <div className="size-full transition duration-700 group-hover:scale-105">
                    <CategoryArt slug={category.slug} label={category.name} />
                  </div>
                </div>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-900/85 via-ink-900/45 to-transparent px-3 pb-3 pt-10 text-[12px] font-semibold text-cream-50">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-28 px-4 py-12 sm:px-6 lg:py-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-brand-600">The process</p>
            <h2 className="font-display mt-2 text-3xl text-ink-900">How it works</h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-700/55">
              From sign-up to delivered — three simple steps.
            </p>
          </div>
          <Link
            to="/how-it-works"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
          >
            Full guide
            <ArrowRightIcon className="size-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ol className="grid gap-5 sm:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="surface relative p-6">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-cream-100 text-brand-700">
                  {step.icon}
                </span>
                <span className="font-display text-3xl leading-none text-cream-300">
                  0{index + 1}
                </span>
              </div>
              <h3 className="font-display mt-5 text-lg text-ink-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-ink-700/60">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Buyers / sellers */}
      <section
        id="why"
        className="scroll-mt-28 border-y border-cream-200 bg-white/60 px-4 py-12 sm:px-6 lg:py-16"
      >
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="surface flex flex-col p-7 sm:p-9">
            <span className="eyebrow text-brand-600">For buyers</span>
            <h2 className="font-display mt-2 text-2xl text-ink-900">Bid with confidence</h2>
            <p className="mt-2 text-sm leading-6 text-ink-700/60">
              Transparent bidding, honest listings and support that has your back.
            </p>
            <ul className="mt-6 flex flex-col gap-3">
              {buyerBenefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5 text-sm text-ink-800">
                  <BadgeCheckIcon className="mt-0.5 size-4.5 shrink-0 text-brass-500" />
                  {benefit}
                </li>
              ))}
            </ul>
            <Link to="/search" className="btn-primary mt-7 self-start">
              Start browsing <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          <div
            id="sell"
            className="scroll-mt-28 overflow-hidden rounded-2xl border border-ink-800 bg-ink-900 text-cream-50 shadow-[var(--shadow-card)]"
          >
            <div className="grid gap-6 p-7 sm:p-9">
              <div>
                <span className="eyebrow text-brand-400">For sellers</span>
                <h2 className="font-display mt-2 text-2xl text-cream-50">Turn clutter into cash</h2>
                <p className="mt-2 text-sm leading-6 text-cream-100/60">
                  Reach bidders across Canada and get paid with tracked payouts.
                </p>
                <ul className="mt-5 flex flex-col gap-3">
                  {sellerBenefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm text-cream-100/80">
                      <BadgeCheckIcon className="mt-0.5 size-4.5 shrink-0 text-brass-300" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <Link to="/seller/onboarding" className="btn-gold mt-7">
                  Start selling today <ArrowRightIcon className="size-4" />
                </Link>
              </div>
              <div className="overflow-hidden rounded-xl border border-white/10">
                <SellerStudioArt />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-28 px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow text-brand-600">Support</p>
            <h2 className="font-display mt-2 text-3xl text-ink-900">Help &amp; FAQ</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-ink-700/55">
              The answers most bidders and sellers ask for first. Still stuck? Our help centre has
              the full guides.
            </p>
            <Link to="/help" className="btn-outline mt-6">
              Visit help centre <ArrowRightIcon className="size-4" />
            </Link>
          </div>

          <div className="surface divide-y divide-cream-200 overflow-hidden px-6">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink-900">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="text-lg leading-none text-brass-500 transition group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-2 pr-6 text-sm leading-relaxed text-ink-700/65">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA — full-bleed band */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-brand-900 to-brand-800 px-4 py-14 text-center text-cream-50 sm:px-6 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brass-400/80 to-transparent"
        />
        <p className="eyebrow text-brand-400">Start today</p>
        <h2 className="font-display mt-3 text-3xl">Ready to find your next treasure?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-cream-100/65">
          Browse hundreds of lots from verified Canadian sellers — or list your first item in
          minutes.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/search" className="btn-gold">
            Explore auctions
          </Link>
          <Link
            to="/auth/register"
            className="btn border border-white/25 text-cream-50 hover:bg-white/10"
          >
            Create free account
          </Link>
        </div>
      </section>
    </div>
  );
}
