export function CurrentBid({
  amountMinor,
  currency,
  bidCount,
}: {
  amountMinor: number;
  currency: string;
  bidCount?: number;
}) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-700/45">
        Current bid
      </span>
      <span className="price font-display text-3xl text-ink-900">
        {(amountMinor / 100).toLocaleString('en-CA', {
          style: 'currency',
          currency,
          minimumFractionDigits: 2,
        })}
      </span>
      {bidCount !== undefined && (
        <span className="text-xs text-ink-700/50">
          {bidCount} {bidCount === 1 ? 'bid' : 'bids'}
        </span>
      )}
    </div>
  );
}
