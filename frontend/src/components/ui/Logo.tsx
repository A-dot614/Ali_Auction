/** Brand mark: obsidian black tile with a white/orange gavel and yellow base accent. */
export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink-900 ring-1 ring-brass-400/40 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-[68%] -translate-y-[6%]">
        <g transform="rotate(-40 12 11)">
          <rect x="10.75" y="4" width="2.5" height="11" rx="1.25" fill="#f97316" />
          <rect x="6.5" y="2.5" width="11" height="5" rx="2" fill="#ffffff" />
        </g>
        <rect x="5" y="16.5" width="14" height="3.5" rx="1.5" fill="#facc15" />
      </svg>
    </span>
  );
}
