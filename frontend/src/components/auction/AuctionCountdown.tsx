import { useEffect, useState } from 'react';

// TODO: a shared countdown clock could replace these per-card 1s timers, but it
// would change server-time offset handling and is intentionally deferred.

function timeLeft(endsAt: string, serverTime: string) {
  const offset = new Date(serverTime).getTime() - Date.now();
  const remaining = new Date(endsAt).getTime() - (Date.now() + offset);

  if (remaining <= 0) {
    return 'Ended';
  }

  const days = Math.floor(remaining / 86_400_000);
  const hours = Math.floor((remaining % 86_400_000) / 3_600_000);
  const minutes = Math.floor((remaining % 3_600_000) / 60_000);
  const seconds = Math.floor((remaining % 60_000) / 1_000);

  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function AuctionCountdown({
  endsAt,
  serverTime,
  isOpen,
  compact = false,
  variant = 'stacked',
}: {
  endsAt: string;
  serverTime: string;
  isOpen: boolean;
  compact?: boolean;
  variant?: 'stacked' | 'value';
}) {
  const [label, setLabel] = useState(() => timeLeft(endsAt, serverTime));

  useEffect(() => {
    const update = () => setLabel(timeLeft(endsAt, serverTime));
    update();

    const timer = window.setInterval(update, 1_000);

    return () => window.clearInterval(timer);
  }, [endsAt, serverTime]);

  if (variant === 'value') {
    return (
      <span
        className={`price font-mono font-semibold ${compact ? 'text-base' : 'text-xl'}`}
        aria-live="off"
      >
        {label}
      </span>
    );
  }

  return (
    <div className={`flex flex-col ${compact ? 'items-end gap-0.5' : ''}`} aria-live="off">
      <span
        className={`font-semibold uppercase tracking-[0.14em] text-current opacity-55 ${
          compact ? 'text-[9px]' : 'text-[10px] tracking-[0.16em]'
        }`}
      >
        {isOpen ? 'Time remaining' : 'Auction ended'}
      </span>
      <span className={`price font-mono font-semibold ${compact ? 'text-sm' : 'text-xl'}`}>
        {label}
      </span>
    </div>
  );
}
