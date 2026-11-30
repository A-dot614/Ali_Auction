import type { ReactNode } from 'react';

interface IconProps {
  className?: string;
}

const base = 'size-[18px] shrink-0';

function Svg({ className = base, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const DashboardIcons = {
  overview: (props: IconProps) => (
    <Svg {...props}>
      <rect x="3" y="3" width="7" height="9" rx="1.6" />
      <rect x="14" y="3" width="7" height="5" rx="1.6" />
      <rect x="14" y="12" width="7" height="9" rx="1.6" />
      <rect x="3" y="16" width="7" height="5" rx="1.6" />
    </Svg>
  ),
  users: (props: IconProps) => (
    <Svg {...props}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
      <path d="M16 5.5a3 3 0 0 1 0 5.8" />
      <path d="M17.5 15.2c2 .5 3.5 2.2 3.5 4.8" />
    </Svg>
  ),
  orders: (props: IconProps) => (
    <Svg {...props}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z" />
      <path d="M9 8h6M9 12h6M9 16h3" />
    </Svg>
  ),
  auctions: (props: IconProps) => (
    <Svg {...props}>
      <path d="m4 16 8-8" />
      <path d="m9.5 4.5 5 5" />
      <path d="m14.5 9.5 5 5" />
      <path d="M3 21h9" />
      <path d="m13 15 4 4" />
    </Svg>
  ),
  payments: (props: IconProps) => (
    <Svg {...props}>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="M2.5 10h19" />
      <path d="M6.5 15h3" />
    </Svg>
  ),
  disputes: (props: IconProps) => (
    <Svg {...props}>
      <path d="M12 3 4 6v5c0 4.8 3.2 8.3 8 10 4.8-1.7 8-5.2 8-10V6Z" />
      <path d="M12 8v4.5" />
      <path d="M12 16h.01" />
    </Svg>
  ),
  verification: (props: IconProps) => (
    <Svg {...props}>
      <path d="M12 3 4.5 6v5c0 4.6 3 8.1 7.5 10 4.5-1.9 7.5-5.4 7.5-10V6Z" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </Svg>
  ),
  audit: (props: IconProps) => (
    <Svg {...props}>
      <path d="M6 3h9l4 4v14H6Z" />
      <path d="M15 3v4h4" />
      <path d="M9 12h6M9 16h6" />
    </Svg>
  ),
  jobs: (props: IconProps) => (
    <Svg {...props}>
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="m5.3 5.3 2.3 2.3M16.4 16.4l2.3 2.3M18.7 5.3l-2.3 2.3M7.6 16.4l-2.3 2.3" />
    </Svg>
  ),
  listings: (props: IconProps) => (
    <Svg {...props}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m3 16 5-5 4 4 3-3 6 6" />
      <circle cx="8.5" cy="8.5" r="1.5" />
    </Svg>
  ),
  payouts: (props: IconProps) => (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 8.8c-.7-.8-1.7-1.2-3-1.2-1.8 0-3 .9-3 2.2 0 3.1 6 1.5 6 4.5 0 1.3-1.3 2.2-3 2.2-1.3 0-2.4-.5-3-1.3" />
      <path d="M12 5.6v12.8" />
    </Svg>
  ),
  setup: (props: IconProps) => (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1Z" />
    </Svg>
  ),
  arrow: (props: IconProps) => (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  ),
  trendUp: (props: IconProps) => (
    <Svg {...props}>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </Svg>
  ),
  clock: (props: IconProps) => (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </Svg>
  ),
  check: (props: IconProps) => (
    <Svg {...props}>
      <path d="M20 6 9 17l-5-5" />
    </Svg>
  ),
  alert: (props: IconProps) => (
    <Svg {...props}>
      <path d="M12 3 2.5 20h19Z" />
      <path d="M12 9v5M12 17h.01" />
    </Svg>
  ),
  store: (props: IconProps) => (
    <Svg {...props}>
      <path d="M3 9.5 4.5 4h15L21 9.5" />
      <path d="M3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      <path d="M5 13v7h14v-7" />
      <path d="M9 20v-5h6v5" />
    </Svg>
  ),
};

export type DashboardIconName = keyof typeof DashboardIcons;
