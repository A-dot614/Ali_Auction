import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DashboardIcons, type DashboardIconName } from './DashboardIcons';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow text-brass-600">{eyebrow}</p>}
        <h1 className="font-display mt-1.5 text-[30px] leading-[1.1] text-ink-900 sm:text-[34px]">
          {title}
        </h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-ink-700/55">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

const toneStyles = {
  brand: { icon: 'bg-brand-50 text-brand-700', bar: 'from-brand-600 to-brand-400' },
  brass: { icon: 'bg-brass-100 text-brass-700', bar: 'from-brass-500 to-brass-300' },
  ink: { icon: 'bg-cream-100 text-ink-800', bar: 'from-ink-900 to-ink-700' },
  danger: { icon: 'bg-red-50 text-red-700', bar: 'from-red-600 to-red-400' },
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'brand',
  href,
  compact = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: DashboardIconName;
  tone?: keyof typeof toneStyles;
  href?: string;
  compact?: boolean;
}) {
  const Icon = icon ? DashboardIcons[icon] : null;
  const styles = toneStyles[tone];
  const content = (
    <>
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${styles.bar} opacity-70`}
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/45">
            {label}
          </p>
          <p
            className={`price font-display text-ink-900 ${compact ? 'mt-1.5 text-2xl' : 'mt-2 text-[30px] leading-none'}`}
          >
            {value}
          </p>
          {hint && <p className="mt-1.5 text-[11px] leading-4 text-ink-700/45">{hint}</p>}
        </div>
        {Icon && (
          <span className={`flex size-9 items-center justify-center rounded-xl ${styles.icon}`}>
            <Icon className="size-[17px]" />
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        to={href}
        className="surface surface-hover relative block overflow-hidden p-4 focus-visible:outline-brass-500"
      >
        {content}
      </Link>
    );
  }

  return <div className="surface relative overflow-hidden p-4">{content}</div>;
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
  padded = true,
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={`surface overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-cream-200/80 px-5 py-4">
          <div>
            {title && <h2 className="font-display text-lg leading-tight text-ink-900">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-ink-700/50">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={padded ? 'p-5' : ''}>{children}</div>
    </section>
  );
}

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export function MiniBarChart({
  data,
  formatValue = (value: number) => String(value),
  emptyLabel = 'No activity in this period.',
  accent = 'brand',
}: {
  data: ChartPoint[];
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  accent?: 'brand' | 'brass';
}) {
  const max = Math.max(1, ...data.map((point) => point.value));
  const hasValues = data.some((point) => point.value > 0 || (point.secondary ?? 0) > 0);
  const bar = accent === 'brass' ? 'from-brass-500 to-brass-300' : 'from-brand-700 to-brand-400';

  if (!hasValues) {
    return <p className="py-10 text-center text-sm text-ink-700/45">{emptyLabel}</p>;
  }

  return (
    <div>
      <div className="flex h-[168px] items-end gap-2 sm:gap-3">
        {data.map((point) => {
          const height = Math.max(3, Math.round((point.value / max) * 100));
          return (
            <div key={point.label} className="group flex h-full min-w-0 flex-1 flex-col justify-end">
              <div className="relative flex h-full items-end">
                <div
                  className={`w-full rounded-t-lg bg-gradient-to-t ${bar} transition-all duration-500 group-hover:opacity-80`}
                  style={{ height: `${height}%` }}
                  title={`${point.label}: ${formatValue(point.value)}`}
                />
                <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink-900 px-2 py-1 text-[10px] font-semibold text-cream-50 group-hover:block">
                  {formatValue(point.value)}
                </span>
              </div>
              <p className="mt-2 truncate text-center text-[10px] font-medium text-ink-700/45">
                {point.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ProgressBar({
  value,
  label,
  hint,
}: {
  value: number;
  label: string;
  hint?: string;
}) {
  const width = Math.min(100, Math.max(0, Math.round(value)));

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-ink-800">{label}</p>
        <p className="price text-sm font-bold text-ink-900">{width}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-700 to-brand-400"
          style={{ width: `${width}%` }}
        />
      </div>
      {hint && <p className="mt-1.5 text-[11px] text-ink-700/45">{hint}</p>}
    </div>
  );
}

export function Pagination({
  page,
  lastPage,
  total,
  onChange,
}: {
  page: number;
  lastPage: number;
  total?: number;
  onChange: (page: number) => void;
}) {
  if (lastPage <= 1) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream-200/80 px-5 py-3.5">
      <p className="text-xs text-ink-700/50">
        Page {page} of {lastPage}
        {typeof total === 'number' ? ` · ${total} records` : ''}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onChange(Math.max(1, page - 1))}
          className="rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= lastPage}
          onClick={() => onChange(Math.min(lastPage, page + 1))}
          className="rounded-lg border border-cream-300 bg-white px-3 py-1.5 text-xs font-semibold text-ink-800 transition hover:border-brand-300 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; count?: number }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter">
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value || 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              active
                ? 'border-brand-700 bg-brand-700 text-cream-50'
                : 'border-cream-300 bg-white text-ink-700/70 hover:border-brand-300 hover:text-brand-800'
            }`}
          >
            {option.label}
            {typeof option.count === 'number' && (
              <span className={active ? 'ml-1.5 text-cream-50/70' : 'ml-1.5 text-ink-700/40'}>
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export const tableClasses = {
  wrap: 'overflow-x-auto',
  table: 'w-full min-w-[640px] text-left text-sm',
  head: 'border-b border-cream-200 bg-cream-50/80 text-[10px] uppercase tracking-[0.14em] text-ink-700/45',
  th: 'px-5 py-3 font-semibold',
  body: 'divide-y divide-cream-200/70',
  td: 'px-5 py-3.5 align-middle',
};

export function EmptyHint({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-cream-300 bg-cream-50/60 px-5 py-8 text-center text-sm text-ink-700/50">
      {children}
    </p>
  );
}
