import type { ReactNode } from 'react';
import { isApiClientError } from '../../services/api/client';

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-14 text-sm text-ink-700/65" role="status">
      <span className="size-5 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
      <span className="font-medium">{label}…</span>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      className="flex items-start gap-3.5 rounded-2xl border border-red-200/80 bg-red-50/90 p-5 shadow-[var(--shadow-card)]"
      role="alert"
    >
      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true">
          <circle cx="10" cy="10" r="7.5" />
          <path d="M10 6.5v4.2M10 13.5h.01" strokeLinecap="round" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-red-900">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100/60"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

export function PermissionDenied({ message = 'You do not have permission to view this page.' }: { message?: string }) {
  return (
    <div
      className="flex items-start gap-3.5 rounded-2xl border border-brass-200 bg-brass-50 p-6 shadow-[var(--shadow-card)]"
      role="alert"
    >
      <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-brass-100 text-brass-700">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4.5" aria-hidden="true">
          <rect x="4.5" y="9" width="11" height="8" rx="2" />
          <path d="M7 9V6.5a3 3 0 0 1 6 0V9" strokeLinecap="round" />
        </svg>
      </span>
      <div>
        <p className="font-display text-lg text-ink-900">Permission denied</p>
        <p className="mt-1 text-sm text-ink-700/75">{message}</p>
        <a
          href="/account"
          className="mt-3 inline-flex items-center rounded-xl bg-ink-900 px-3.5 py-2 text-xs font-semibold text-cream-50 transition hover:bg-brand-800"
        >
          Go to your account
        </a>
      </div>
    </div>
  );
}

export function RequestError({
  error,
  message,
  onRetry,
}: {
  error?: unknown;
  message: string;
  onRetry?: () => void;
}) {
  if (isApiClientError(error) && (error.status === 403 || error.code === 'FORBIDDEN')) {
    return <PermissionDenied />;
  }

  if (isApiClientError(error) && error.status === 0) {
    return (
      <ErrorMessage
        message="You appear to be offline. Check your connection and try again."
        onRetry={onRetry}
      />
    );
  }

  return <ErrorMessage message={message} onRetry={onRetry} />;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-cream-300 bg-white/80 px-6 py-10 text-center shadow-[var(--shadow-card)]">
      <span
        aria-hidden="true"
        className="mx-auto mb-3 inline-flex size-11 items-center justify-center rounded-2xl border border-cream-200 bg-cream-50 text-brass-600"
      >
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5">
          <path d="M3.5 6.5 10 3l6.5 3.5v7L10 17l-6.5-3.5v-7Z" strokeLinejoin="round" />
          <path d="M3.7 6.6 10 10l6.3-3.4M10 10v6.8" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="font-display text-xl text-ink-900">{title}</p>
      {children && <div className="mx-auto mt-1.5 max-w-md text-sm text-ink-700/60">{children}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    published: 'bg-brand-50 text-brand-800 ring-brand-300',
    active: 'bg-brand-50 text-brand-800 ring-brand-300',
    live: 'bg-brass-400 text-ink-900 ring-brass-500/40',
    leading: 'bg-brass-400 text-ink-900 ring-brass-500/40',
    verified: 'bg-ink-900 text-brass-300 ring-ink-700',
    approved: 'bg-brand-50 text-brand-800 ring-brand-300',
    delivered: 'bg-ink-900 text-cream-50 ring-ink-700',
    closed_sold: 'bg-ink-900 text-brass-300 ring-ink-700',
    extended: 'bg-brand-100 text-brand-900 ring-brand-300',
    scheduled: 'bg-cream-100 text-ink-800 ring-cream-300',
    shipped: 'bg-brand-50 text-brand-700 ring-brand-200',
    paid: 'bg-brass-100 text-ink-900 ring-brass-400/50',
    captured: 'bg-brass-100 text-ink-900 ring-brass-400/50',
    released: 'bg-brass-100 text-ink-900 ring-brass-400/50',
    resolved: 'bg-brand-50 text-brand-800 ring-brand-300',
    unread: 'bg-brass-400 text-ink-900 ring-brass-500/40',
    unpaid: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    pending_approval: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    pending_verification: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    awaiting_payment: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    submitted: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    resubmission_required: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    in_review: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    draft: 'bg-cream-100 text-ink-700/75 ring-cream-300',
    not_submitted: 'bg-cream-100 text-ink-700/75 ring-cream-300',
    pending_review: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    closed: 'bg-cream-100 text-ink-700/75 ring-cream-300',
    closed_unsold: 'bg-cream-100 text-ink-700/75 ring-cream-300',
    rejected: 'bg-red-50 text-red-700 ring-red-600/20',
    cancelled: 'bg-red-50 text-red-700 ring-red-600/20',
    failed: 'bg-red-50 text-red-700 ring-red-600/20',
    refunded: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide ring-1 ring-inset ${colors[status] ?? 'bg-cream-100 text-ink-700/75 ring-cream-300'}`}
    >
      {status.replaceAll('_', ' ')}
    </span>
  );
}
