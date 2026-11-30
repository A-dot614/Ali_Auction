import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { AssistantWidget } from '../../features/assistant/AssistantWidget';
import { footerLinks } from '../../features/content/content';
import { useCart } from '../../features/shop/CartContext';
import { catalogueApi, notificationApi } from '../../services/api/endpoints';
import { Spinner } from '../ui/Feedback';
import { LogoMark } from '../ui/Logo';

interface NavItem {
  to: string;
  label: string;
  visible: boolean;
  badge?: number;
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

function ChevronDownIcon({ className = 'size-4' }: { className?: string }) {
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
      <path d="m5 7.5 5 5 5-5" />
    </svg>
  );
}

function BellIcon({ className = 'size-5' }: { className?: string }) {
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
      <path d="M10 2.5a5 5 0 0 0-5 5v3l-1.5 2.5h13L15 10.5v-3a5 5 0 0 0-5-5Z" />
      <path d="M8 15.5a2 2 0 0 0 4 0" />
    </svg>
  );
}

function HeartIcon({ className = 'size-5' }: { className?: string }) {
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
      <path d="M10 16.5S3 12.5 3 7.6A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 7 1.6c0 4.9-7 8.9-7 8.9Z" />
    </svg>
  );
}

function CartIcon({ className = 'size-5' }: { className?: string }) {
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
      <path d="M2.5 3h1.8l1.7 8.6h8.3l1.6-6.2H5.2" />
      <circle cx="7.6" cy="15.6" r="1.5" />
      <circle cx="13.8" cy="15.6" r="1.5" />
    </svg>
  );
}

function UserIcon({ className = 'size-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="10" cy="7" r="3.2" />
      <path d="M4.2 16.4c.8-2.9 3-4.6 5.8-4.6s5 1.7 5.8 4.6" />
    </svg>
  );
}

function GridIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <rect x="3" y="3" width="6" height="6" rx="1.5" />
      <rect x="11" y="3" width="6" height="6" rx="1.5" />
      <rect x="3" y="11" width="6" height="6" rx="1.5" />
      <rect x="11" y="11" width="6" height="6" rx="1.5" />
    </svg>
  );
}

export function Header({ showNavRow = true }: { showNavRow?: boolean }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { count: cartCount } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!categoryOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCategoryOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) {
        setCategoryOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [categoryOpen]);

  useEffect(() => {
    if (!workspaceOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setWorkspaceOpen(false);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (workspaceRef.current && !workspaceRef.current.contains(event.target as Node)) {
        setWorkspaceOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [workspaceOpen]);

  const notifications = useQuery({
    queryKey: ['notifications', 'nav'],
    queryFn: ({ signal }) => notificationApi.list(50, 1, signal),
    enabled: isAuthenticated,
    refetchInterval: 60_000,
  });

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => catalogueApi.categories(signal),
  });

  const unreadCount =
    notifications.data?.data.filter((notification) => notification.read_at === null).length ?? 0;

  const isSeller = Boolean(user?.roles?.some((role) => ['seller', 'admin', 'super_admin'].includes(role)));
  const isAdmin = Boolean(user?.roles?.some((role) => ['admin', 'super_admin'].includes(role)));

  const publicLinks: NavItem[] = [
    { to: '/', label: 'Home', visible: true },
    { to: '/shop', label: 'Shop', visible: true },
    { to: '/search', label: 'Browse Auctions', visible: true },
    { to: '/how-it-works', label: 'How It Works', visible: true },
    { to: '/help', label: 'Help Centre', visible: true },
    { to: '/contact', label: 'Contact', visible: true },
    { to: '/seller/onboarding', label: 'Sell', visible: true },
  ];

  const roleGroups: { title: string; links: NavItem[] }[] = [
    {
      title: 'Buyer',
      links: [
        { to: '/buyer/dashboard', label: 'Dashboard', visible: isAuthenticated },
        { to: '/buyer/bids', label: 'My bids', visible: isAuthenticated },
        { to: '/buyer/watchlist', label: 'Watchlist', visible: isAuthenticated },
        { to: '/buyer/orders', label: 'Orders', visible: isAuthenticated },
        { to: '/buyer/offers', label: 'Offers', visible: isAuthenticated },
        { to: '/buyer/saved-searches', label: 'Saved searches', visible: isAuthenticated },
        { to: '/messages', label: 'Messages', visible: isAuthenticated },
        {
          to: '/notifications',
          label: 'Notifications',
          visible: isAuthenticated,
          badge: unreadCount,
        },
      ],
    },
    {
      title: 'Seller',
      links: [
        { to: '/seller/dashboard', label: 'Dashboard', visible: isSeller },
        { to: '/seller/listings', label: 'Listings', visible: isSeller },
        { to: '/seller/orders', label: 'Orders', visible: isSeller },
        { to: '/seller/auctions', label: 'Auctions', visible: isSeller },
        { to: '/seller/payouts', label: 'Payouts', visible: isSeller },
        { to: '/seller/offers', label: 'Offers', visible: isSeller },
        { to: '/seller/onboarding', label: 'Setup', visible: isSeller },
      ],
    },
    {
      title: 'Admin',
      links: [
        { to: '/admin', label: 'Overview', visible: isAdmin },
        { to: '/admin/users', label: 'Users', visible: isAdmin },
        { to: '/admin/orders', label: 'Orders', visible: isAdmin },
        { to: '/admin/auctions', label: 'Auctions', visible: isAdmin },
        { to: '/admin/seller-verifications', label: 'Verifications', visible: isAdmin },
        { to: '/admin/failed-jobs', label: 'Failed jobs', visible: isAdmin },
        { to: '/admin/disputes', label: 'Disputes', visible: isAdmin },
        { to: '/admin/payments', label: 'Payments', visible: isAdmin },
        { to: '/admin/listings', label: 'Listings', visible: isAdmin },
        { to: '/admin/categories', label: 'Categories', visible: isAdmin },
        { to: '/admin/coupons', label: 'Coupons', visible: isAdmin },
        { to: '/admin/settings', label: 'Settings', visible: isAdmin },
      ],
    },
  ];

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();

    if (searchTerm.trim()) {
      params.set('q', searchTerm.trim());
    }
    if (searchCategory) {
      params.set('category', searchCategory);
    }

    const queryString = params.toString();
    navigate(queryString ? `/search?${queryString}` : '/search');
  };

  const navLink = ({ to, label, badge }: NavItem) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/'}
      onClick={() => setMenuOpen(false)}
      className={({ isActive }) =>
        `flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-[13px] font-medium transition ${
          isActive
            ? 'bg-white/10 text-brass-300'
            : 'text-cream-100/70 hover:bg-white/10 hover:text-white'
        }`
      }
    >
      {label}
      {badge !== undefined && badge > 0 && (
        <span
          aria-label={`${badge} unread notifications`}
          className="rounded-full bg-brand-600 px-1.5 text-xs font-bold text-white"
        >
          {badge}
        </span>
      )}
    </NavLink>
  );

  const visibleRoleGroups = roleGroups
    .map((group) => ({ ...group, links: group.links.filter((link) => link.visible) }))
    .filter((group) => group.links.length > 0);

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200 bg-white/95 backdrop-blur-xl">
      <div className="bg-ink-900 text-cream-100/70">
        <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 text-[11px] tracking-wide sm:px-6">
          <p className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="inline-flex size-1.5 shrink-0 rounded-full bg-brass-400" />
            <span aria-hidden="true">🇨🇦</span>
            <span className="truncate">
              <span className="sm:hidden">Proudly Canadian</span>
              <span className="hidden sm:inline">
                Canada&rsquo;s Premier Online Auction Platform
              </span>
            </span>
          </p>
          <p className="hidden text-cream-100/45 sm:block">Buy · Sell · Bid with Confidence</p>
          <nav aria-label="Utility navigation" className="flex gap-5">
            <Link to="/help" className="transition hover:text-white">
              Help
            </Link>
            <Link to="/contact" className="transition hover:text-white">
              Contact Us
            </Link>
            <Link to="/about" className="transition hover:text-white">
              About Us
            </Link>
          </nav>
        </div>
      </div>

      <div className="flex w-full items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <LogoMark className="size-10 transition duration-300 group-hover:-rotate-3" />
          <span className="font-display text-xl leading-none tracking-tight text-ink-900">
            AliAuction<span className="text-brass-500">.ca</span>
          </span>
        </Link>

        <form
          onSubmit={handleSearchSubmit}
          className="ml-1 hidden min-w-0 flex-1 items-center rounded-full border border-cream-300 bg-white p-1 transition focus-within:border-brass-400 focus-within:ring-2 focus-within:ring-brass-100 sm:ml-2 lg:flex"
        >
          <label className="sr-only" htmlFor="header-category">
            Search within category
          </label>
          <select
            id="header-category"
            value={searchCategory}
            onChange={(event) => setSearchCategory(event.target.value)}
            className="min-h-9 max-w-44 rounded-full border-0 bg-transparent px-3 text-xs font-medium text-ink-900 focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.data?.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>

          <span aria-hidden="true" className="h-6 w-px shrink-0 bg-cream-200" />

          <div className="relative min-w-0 flex-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-700/40" />
            <input
              aria-label="Search auctions"
              type="search"
              placeholder="Search lots, makers and collections…"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="min-h-9 w-full border-0 bg-transparent pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-700/35 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            aria-label="Search"
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-brass-400 text-ink-900 transition hover:bg-brass-300"
          >
            <SearchIcon className="size-4" />
          </button>
        </form>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
          {isAuthenticated ? (
            <>
              <Link
                to="/notifications"
                aria-label={
                  unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'
                }
                className="relative inline-flex size-10 items-center justify-center rounded-full border border-cream-200 bg-white text-ink-900 transition hover:border-brass-400 hover:text-brand-700"
              >
                <BellIcon />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 size-2 rounded-full bg-brass-400 ring-2 ring-cream-50" />
                )}
              </Link>
              <Link
                to="/buyer/watchlist"
                aria-label="Watchlist"
                className="hidden size-10 items-center justify-center rounded-full border border-cream-200 bg-white text-ink-900 transition hover:border-brass-400 hover:text-brand-700 sm:inline-flex"
              >
                <HeartIcon />
              </Link>
              <Link
                to="/account/edit"
                className="ml-1 hidden max-w-36 items-center gap-2 truncate rounded-full border border-cream-300 bg-white px-3 py-2 text-xs font-semibold text-ink-800 transition hover:border-brand-300 sm:inline-flex"
              >
                <span className="inline-flex size-5 items-center justify-center rounded-full bg-brand-700 text-[10px] font-bold text-cream-50">
                  {user?.name?.slice(0, 1).toUpperCase() ?? 'A'}
                </span>
                <span className="truncate">{user?.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="hidden rounded-full px-3 py-2 text-xs font-medium text-ink-700/70 transition hover:bg-cream-100 hover:text-ink-900 lg:inline"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth/login"
                aria-label="Log in"
                className="inline-flex size-10 items-center justify-center rounded-full border border-cream-200 bg-white text-ink-900 transition hover:border-brass-400 hover:text-brand-700"
              >
                <UserIcon />
              </Link>
              <Link
                to="/buyer/watchlist"
                aria-label="Watchlist"
                className="hidden size-10 items-center justify-center rounded-full border border-cream-200 bg-white text-ink-900 transition hover:border-brass-400 hover:text-brand-700 sm:inline-flex"
              >
                <HeartIcon />
              </Link>
            </>
          )}

          <Link
            to="/cart"
            aria-label={cartCount > 0 ? `Cart (${cartCount} items)` : 'Cart'}
            className="relative inline-flex size-10 items-center justify-center rounded-full border border-cream-200 bg-white text-ink-900 transition hover:border-brass-400 hover:text-brand-700"
          >
            <CartIcon />
            {cartCount > 0 && (
              <span className="absolute right-1 top-1 min-w-4 rounded-full bg-brass-400 px-1 text-center text-[10px] font-bold leading-4 text-ink-900">
                {cartCount}
              </span>
            )}
          </Link>

              {!isAuthenticated && (
                <Link
                  to="/auth/login"
                  className="ml-1 hidden rounded-full bg-brass-400 px-4 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-brass-300 sm:inline-flex"
                >
                  Log in
                </Link>
              )}
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="ml-1 inline-flex size-10 items-center justify-center rounded-full border border-cream-300 bg-white text-ink-800 transition hover:border-brand-300 md:hidden"
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {showNavRow && (
      <nav aria-label="Main navigation" className="hidden bg-ink-900 md:block">
        <div className="flex w-full items-center gap-3 px-4 sm:px-6">
          <div className="relative shrink-0" ref={categoryRef}>
            <button
              type="button"
              aria-expanded={categoryOpen}
              aria-haspopup="true"
              onClick={() => setCategoryOpen((open) => !open)}
              className="my-1.5 inline-flex min-h-9 items-center gap-2 rounded-lg bg-brass-400 px-4 text-[13px] font-semibold text-ink-900 transition hover:bg-brass-300"
            >
              <GridIcon />
              Shop by Category
              <ChevronDownIcon className={`size-3.5 transition-transform ${categoryOpen ? 'rotate-180' : ''}`} />
            </button>

            {categoryOpen && (
              <div className="absolute left-0 top-full z-40 mt-2 w-80 rounded-2xl border border-cream-200 bg-white p-2 shadow-[var(--shadow-lift)]">
                <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/40">
                  Browse departments
                </p>
                {categories.isPending && (
                  <p className="px-3 py-2 text-sm text-ink-700/60">Loading categories…</p>
                )}
                {categories.isError && (
                  <Link
                    to="/categories"
                    onClick={() => setCategoryOpen(false)}
                    className="block rounded-xl px-3 py-2 text-sm font-medium text-brand-700 hover:bg-cream-100"
                  >
                    Browse all categories
                  </Link>
                )}
                {categories.data?.map((category) => (
                  <Link
                    key={category.id}
                    to={`/search?category=${encodeURIComponent(category.slug)}`}
                    onClick={() => setCategoryOpen(false)}
                    className="group flex items-center justify-between rounded-xl px-3 py-2 text-sm text-ink-800 transition hover:bg-cream-100 hover:text-brand-800"
                  >
                    {category.name}
                    <span aria-hidden="true" className="text-brass-500 opacity-0 transition group-hover:opacity-100">
                      →
                    </span>
                  </Link>
                ))}
                <Link
                  to="/categories"
                  onClick={() => setCategoryOpen(false)}
                  className="mt-1 block rounded-xl border-t border-cream-200 px-3 py-2.5 text-sm font-semibold text-brand-700 hover:bg-cream-100"
                >
                  All categories →
                </Link>
              </div>
            )}
          </div>

          <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1.5">
            <span className="mx-1 h-5 w-px shrink-0 bg-white/15" aria-hidden="true" />
            {publicLinks.slice(0, 3).map(navLink)}
            <Link
              to="/search?category=sports-memorabilia"
              className="flex shrink-0 items-center rounded-md px-3 py-2 text-[13px] font-medium text-cream-100/70 transition hover:bg-white/10 hover:text-white"
            >
              Sports Cards &amp; Collectibles
            </Link>
            {publicLinks.slice(3).map(navLink)}
          </div>

          {visibleRoleGroups.length > 0 && (
              <div className="relative shrink-0" ref={workspaceRef}>
                <button
                  type="button"
                  aria-expanded={workspaceOpen}
                  aria-haspopup="true"
                  onClick={() => setWorkspaceOpen((open) => !open)}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium transition ${
                    workspaceOpen
                      ? 'bg-white/10 text-brass-300'
                      : 'text-cream-100/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  My workspace
                  <ChevronDownIcon
                    className={`size-3.5 transition-transform ${workspaceOpen ? 'rotate-180' : ''}`}
                  />
                  {unreadCount > 0 && (
                    <span className="size-1.5 rounded-full bg-brass-400" aria-hidden="true" />
                  )}
                </button>

                {workspaceOpen && (
                  <div className="absolute right-0 top-full z-40 mt-2 w-[24rem] max-w-[calc(100vw-1.5rem)] rounded-2xl border border-cream-200 bg-white p-3 shadow-[var(--shadow-lift)]">
                    <div className="grid gap-3 sm:grid-cols-3">
                      {visibleRoleGroups.map((group) => (
                        <div key={group.title}>
                          <p className="px-2 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/35">
                            {group.title}
                          </p>
                          {group.links.map((link) => (
                            <NavLink
                              key={link.to}
                              to={link.to}
                              onClick={() => setWorkspaceOpen(false)}
                              className={({ isActive }) =>
                                `flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-[13px] transition ${
                                  isActive
                                    ? 'bg-brand-50 font-semibold text-brand-800'
                                    : 'text-ink-800 hover:bg-cream-100'
                                }`
                              }
                            >
                              {link.label}
                              {link.badge !== undefined && link.badge > 0 && (
                                <span className="rounded-full bg-brass-400 px-1.5 text-[10px] font-bold text-ink-900">
                                  {link.badge}
                                </span>
                              )}
                            </NavLink>
                          ))}
                        </div>
                      ))}
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setWorkspaceOpen(false)}
                        className="mt-2 block rounded-xl border-t border-cream-200 px-2.5 py-2.5 text-[13px] font-semibold text-brand-700 hover:bg-cream-100"
                      >
                        Open admin console →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
        </div>
      </nav>
      )}

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-cream-200 bg-cream-50 px-4 py-3 md:hidden"
        >
          <div>{publicLinks.map(navLink)}</div>
          {visibleRoleGroups.map((group) => (
            <div key={group.title}>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/35">
                {group.title}
              </p>
              {group.links.map(navLink)}
            </div>
          ))}
          {isAuthenticated && (
            <>
              <Link
                to="/account"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-ink-700 sm:hidden"
              >
                Account
              </Link>
              <Link
                to="/account/edit"
                onClick={() => setMenuOpen(false)}
                className="block rounded-xl px-3 py-2 text-sm font-medium text-ink-700 sm:hidden"
              >
                Edit account
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="block w-full rounded-xl px-3 py-2 text-left text-sm font-medium text-ink-700 sm:hidden"
              >
                Log out
              </button>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

const currentYear = new Date().getFullYear();

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="text-sm text-cream-100/55 transition hover:text-brass-200">
      {children}
    </Link>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-ink-900 text-cream-100">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-brass-400/70 to-transparent" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <div className="max-w-sm">
          <Link to="/" className="flex items-center gap-2.5">
            <LogoMark className="size-10" />
            <span className="font-display text-xl tracking-tight text-cream-50">
              AliAuction<span className="text-brass-300">.ca</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-cream-100/55">
            Canada&rsquo;s online auction marketplace. CAD-native checkout, verified sellers and a
            clear dispute process when things go wrong.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-cream-100/70">
            <span aria-hidden="true">🍁</span> Proudly Canadian
          </p>
        </div>

        {footerLinks.map((group) => (
          <nav key={group.title} aria-label={`Footer ${group.title}`}>
            <h2 className="eyebrow text-brass-300">{group.title}</h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {group.links.map((link) => (
                <li key={link.to}>
                  <FooterLink to={link.to}>{link.label}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-cream-100/45">
          <p>© {currentYear} AliAuction.ca. All rights reserved.</p>
          <nav aria-label="Legal" className="flex gap-5">
            <FooterLink to="/terms">Terms</FooterLink>
            <FooterLink to="/privacy">Privacy</FooterLink>
            <FooterLink to="/cookies">Cookies</FooterLink>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function BackButton() {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/');
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-2 rounded-full border border-cream-300 bg-white px-3.5 py-2 text-sm font-medium text-ink-800 transition hover:border-brass-400 hover:text-brand-700"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
      >
        <path d="M11.5 5 6.5 10l5 5" />
        <path d="M6.5 10H16" />
      </svg>
      Back
    </button>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const isMinimalAuth = pathname === '/auth/login' || pathname === '/auth/register';
  const hideNavRow = pathname === '/cart';
  const isAdminConsole = pathname === '/admin' || pathname.startsWith('/admin/');

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      {!isMinimalAuth && !isAdminConsole && <Header showNavRow={!hideNavRow} />}
      <main
        id="main-content"
        className={
          isAdminConsole
            ? 'w-full flex-1'
            : isLanding
              ? 'w-full flex-1'
              : 'mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:py-8'
        }
      >
        {isMinimalAuth && (
          <div className="mx-auto mb-4 max-w-5xl">
            <BackButton />
          </div>
        )}
        <Suspense fallback={<Spinner label="Loading page" />}>
          <Outlet />
        </Suspense>
      </main>
      {!isMinimalAuth && !isAdminConsole && <Footer />}
      {!isAdminConsole && <AssistantWidget />}
    </div>
  );
}
