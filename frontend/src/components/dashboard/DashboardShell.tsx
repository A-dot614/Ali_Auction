import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { DashboardIcons, type DashboardIconName } from './DashboardIcons';

type DashboardKind = 'admin' | 'seller';

interface DashboardNavItem {
  to: string;
  label: string;
  icon: DashboardIconName;
  end?: boolean;
}

const navigation: Record<DashboardKind, { title: string; subtitle: string; eyebrow: string; groups: { title: string; items: DashboardNavItem[] }[] }> = {
  admin: {
    eyebrow: 'Operations console',
    title: 'Admin',
    subtitle: 'Marketplace health, trust and money.',
    groups: [
      {
        title: 'Workspace',
        items: [
          { to: '/admin', label: 'Overview', icon: 'overview', end: true },
          { to: '/admin/orders', label: 'Orders', icon: 'orders' },
          { to: '/admin/auctions', label: 'Auctions', icon: 'auctions' },
          { to: '/admin/payments', label: 'Payments', icon: 'payments' },
        ],
      },
      {
        title: 'Catalogue',
        items: [
          { to: '/admin/listings', label: 'Listings', icon: 'listings' },
          { to: '/admin/categories', label: 'Categories', icon: 'listings' },
          { to: '/admin/coupons', label: 'Coupons', icon: 'payments' },
        ],
      },
      {
        title: 'Trust & people',
        items: [
          { to: '/admin/users', label: 'Users', icon: 'users' },
          { to: '/admin/seller-verifications', label: 'Verifications', icon: 'verification' },
          { to: '/admin/disputes', label: 'Disputes', icon: 'disputes' },
        ],
      },
      {
        title: 'System',
        items: [
          { to: '/admin/settings', label: 'Settings', icon: 'setup' },
          { to: '/admin/audit', label: 'Audit log', icon: 'audit' },
          { to: '/admin/failed-jobs', label: 'Failed jobs', icon: 'jobs' },
        ],
      },
    ],
  },
  seller: {
    eyebrow: 'Seller workspace',
    title: 'Seller',
    subtitle: 'Listings, sales and settlements.',
    groups: [
      {
        title: 'Overview',
        items: [
          { to: '/seller/dashboard', label: 'Dashboard', icon: 'overview', end: true },
          { to: '/seller/listings', label: 'Listings', icon: 'listings' },
          { to: '/seller/auctions', label: 'Auctions', icon: 'auctions' },
        ],
      },
      {
        title: 'Fulfilment',
        items: [
          { to: '/seller/orders', label: 'Orders', icon: 'orders' },
          { to: '/seller/payouts', label: 'Payouts', icon: 'payouts' },
          { to: '/seller/offers', label: 'Offers', icon: 'payments' },
          { to: '/seller/onboarding', label: 'Seller setup', icon: 'setup' },
        ],
      },
    ],
  },
};

function initials(name: string | undefined): string {
  if (!name) {
    return 'AL';
  }

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

function NavItem({ item, compact = false }: { item: DashboardNavItem; compact?: boolean }) {
  const Icon = DashboardIcons[item.icon];

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        compact
          ? [
              'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition',
              isActive
                ? 'bg-brand-700 text-cream-50'
                : 'text-ink-700/70 hover:bg-cream-100 hover:text-ink-900',
            ].join(' ')
          : [
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-white/10 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]'
                : 'text-cream-100/60 hover:bg-white/5 hover:text-cream-50',
            ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`size-[18px] shrink-0 ${
              compact
                ? isActive
                  ? 'text-brass-200'
                  : 'text-ink-700/40'
                : isActive
                  ? 'text-brass-300'
                  : 'text-cream-100/45'
            }`}
          />
          <span>{item.label}</span>
          {isActive && !compact && (
            <span className="ml-auto size-1.5 rounded-full bg-brass-300" aria-hidden="true" />
          )}
        </>
      )}
    </NavLink>
  );
}

function SidebarNav({ config }: { config: (typeof navigation)[DashboardKind] }) {
  return (
    <nav aria-label={`${config.title} dashboard`} className="px-3 pb-4">
      {config.groups.map((group) => (
        <div key={group.title} className="mb-4 last:mb-0">
          <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-100/30">
            {group.title}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <NavItem key={item.to} item={item} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function AdminShell({
  config,
  userName,
}: {
  config: (typeof navigation)[DashboardKind];
  userName: string | undefined;
}) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Fixed, independently scrollable admin sidebar. */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/10 bg-ink-900 text-cream-100 lg:flex">
        <div className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-brass-400 to-transparent" />
        <div className="relative shrink-0 p-5 pb-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-brand-500/20 blur-2xl"
          />
          <Link to="/admin" className="relative flex items-center gap-2">
            <span className="font-display text-xl tracking-tight text-cream-50">AliAuction</span>
            <span className="rounded-full bg-brass-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-ink-900">
              Admin
            </span>
          </Link>
          <p className="eyebrow relative mt-4 text-brass-300">{config.eyebrow}</p>
          <p className="relative mt-1 text-xs leading-5 text-cream-100/50">{config.subtitle}</p>
        </div>

        <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto">
          <SidebarNav config={config} />
        </div>

        <div className="shrink-0 border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
            <span className="flex size-9 items-center justify-center rounded-full bg-brass-400 text-xs font-bold text-ink-900">
              {initials(userName)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold text-cream-50">
                {userName ?? 'Signed in'}
              </span>
              <span className="block truncate text-[10px] uppercase tracking-[0.12em] text-cream-100/40">
                Administrator
              </span>
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link
              to="/"
              className="rounded-lg border border-white/10 px-2 py-2 text-center text-[11px] font-semibold text-cream-100/70 transition hover:bg-white/10 hover:text-white"
            >
              View site
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded-lg border border-white/10 px-2 py-2 text-center text-[11px] font-semibold text-cream-100/70 transition hover:bg-white/10 hover:text-white"
            >
              Log out
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-cream-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/admin" className="font-display text-lg text-ink-900 lg:hidden">
              AliAuction<span className="text-brass-500">.ca</span>
            </Link>
            <p className="hidden text-sm font-semibold text-ink-800 lg:block">Admin console</p>
            <span className="hidden items-center gap-1.5 text-[11px] text-ink-700/45 lg:flex">
              <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              All systems operational
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden rounded-xl border border-cream-300 bg-white px-3 py-2 text-xs font-semibold text-ink-800 transition hover:border-brand-300 sm:inline-flex"
            >
              View marketplace
            </Link>
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-ink-900 text-[11px] font-bold text-brass-300">
              {initials(userName)}
            </span>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-cream-200 bg-white p-1 shadow-[var(--shadow-card)] no-scrollbar lg:hidden">
            {config.groups.flatMap((group) =>
              group.items.map((item) => <NavItem key={item.to} item={item} compact />),
            )}
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function DashboardShell({ kind }: { kind: DashboardKind }) {
  const { user } = useAuth();
  const config = navigation[kind];
  const home = kind === 'admin' ? '/admin' : '/seller/dashboard';

  if (kind === 'admin') {
    return <AdminShell config={config} userName={user?.name} />;
  }

  return (
    <div className="flex items-start gap-6 xl:gap-8">
      <aside className="sticky top-24 hidden w-[248px] shrink-0 lg:block">
        <div className="relative max-h-[calc(100vh-7rem)] overflow-y-auto rounded-[26px] border border-white/10 bg-ink-900 text-cream-100 shadow-[var(--shadow-lift)] sidebar-scroll">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-brass-400 to-transparent" />
          <div className="relative p-5 pb-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-12 size-36 rounded-full bg-brand-500/20 blur-2xl"
            />
            <p className="eyebrow text-brass-300">{config.eyebrow}</p>
            <p className="font-display mt-2 text-[26px] leading-none text-cream-50">
              {config.title}
            </p>
            <p className="mt-2 text-xs leading-5 text-cream-100/50">{config.subtitle}</p>
          </div>

          <SidebarNav config={config} />

          <div className="border-t border-white/10 p-3">
            <NavLink
              to={home}
              className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5 transition hover:bg-white/10"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-brass-400 text-xs font-bold text-ink-900">
                {initials(user?.name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold text-cream-50">
                  {user?.name ?? 'Signed in'}
                </span>
                <span className="block truncate text-[10px] uppercase tracking-[0.12em] text-cream-100/40">
                  Seller account
                </span>
              </span>
            </NavLink>
            <p className="mt-3 flex items-center gap-1.5 px-1 text-[10px] text-cream-100/35">
              <span className="size-1.5 rounded-full bg-brass-400" aria-hidden="true" />
              All systems operational
            </p>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-cream-200 bg-white p-1 shadow-[var(--shadow-card)] no-scrollbar lg:hidden">
          {config.groups.flatMap((group) =>
            group.items.map((item) => <NavItem key={item.to} item={item} compact />),
          )}
        </div>
        <Outlet />
      </div>
    </div>
  );
}
