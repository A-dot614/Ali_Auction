import { useId, useState, type ReactNode } from 'react';

interface ArtScene {
  from: string;
  to: string;
  body: ReactNode;
}

function ArtCanvas({
  from,
  to,
  label,
  children,
}: {
  from: string;
  to: string;
  label: string;
  children: ReactNode;
}) {
  const gradientId = `art-${useId().replace(/:/g, '')}`;

  return (
    <svg viewBox="0 0 160 120" role="img" aria-label={label} className="block size-full">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="160" height="120" fill={`url(#${gradientId})`} />
      <circle cx="132" cy="22" r="36" fill="#ffffff" opacity="0.2" />
      <circle cx="18" cy="104" r="30" fill="#ffffff" opacity="0.14" />
      {children}
    </svg>
  );
}

const categoryScenes: Record<string, ArtScene> = {
  'antiques-vintage': {
    from: '#f6f1e6',
    to: '#e7d8bd',
    body: (
      <>
        <rect x="38" y="62" width="84" height="8" rx="3" fill="#8a5a2b" />
        <rect x="45" y="70" width="6" height="26" rx="2" fill="#6b4520" />
        <rect x="109" y="70" width="6" height="26" rx="2" fill="#6b4520" />
        <rect x="72" y="57" width="22" height="5" rx="1.5" fill="#a35a1f" />
        <ellipse cx="58" cy="62" rx="9" ry="3" fill="#6b4520" />
        <rect x="56.5" y="44" width="3" height="18" rx="1.5" fill="#6b4520" />
        <path d="M48 44h20l-4-11h-12z" fill="#d9a441" />
        <path d="M99 58c-6-9-3-19 6-23 9 4 12 14 6 23z" fill="#2f6b5a" />
        <rect x="103" y="33" width="8" height="4" rx="2" fill="#24574a" />
      </>
    ),
  },
  'art-prints': {
    from: '#eef2f7',
    to: '#d5e2f1',
    body: (
      <>
        <path d="M70 34 54 100M90 34l16 66" stroke="#8a6a4a" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M80 36v64" stroke="#a07d55" strokeWidth="4" strokeLinecap="round" fill="none" />
        <rect x="46" y="26" width="68" height="52" rx="4" fill="#ffffff" stroke="#2f5d8a" strokeWidth="4" />
        <rect x="52" y="32" width="56" height="40" fill="#cfe3f7" />
        <circle cx="64" cy="42" r="6" fill="#f5b942" />
        <path d="M52 72 70 50l12 12 10-10 16 20z" fill="#2f5d8a" />
        <path d="M52 72q18-12 32-4 12 6 24-2v6H52z" fill="#7ba05b" />
      </>
    ),
  },
  automotive: {
    from: '#f5eeea',
    to: '#ecd9d3',
    body: (
      <>
        <rect x="18" y="94" width="124" height="4" rx="2" fill="#000000" opacity="0.12" />
        <rect x="30" y="56" width="100" height="26" rx="9" fill="#8a2f2f" />
        <path d="M54 58l10-14h30l10 14z" fill="#6b2323" />
        <path d="M62 56l7-10h18l7 10z" fill="#dcecf5" />
        <rect x="122" y="62" width="9" height="6" rx="3" fill="#f5b942" />
        <circle cx="56" cy="84" r="11" fill="#2b2b2b" />
        <circle cx="56" cy="84" r="4.5" fill="#d9d9d9" />
        <circle cx="108" cy="84" r="11" fill="#2b2b2b" />
        <circle cx="108" cy="84" r="4.5" fill="#d9d9d9" />
      </>
    ),
  },
  'collectibles-coins': {
    from: '#f8f4e4',
    to: '#efdfb6',
    body: (
      <>
        <ellipse cx="54" cy="88" rx="22" ry="8" fill="#c9a227" />
        <ellipse cx="54" cy="80" rx="22" ry="8" fill="#e6c34a" stroke="#8a6d1f" strokeWidth="1.5" />
        <ellipse cx="54" cy="72" rx="22" ry="8" fill="#c9a227" />
        <ellipse cx="54" cy="64" rx="22" ry="8" fill="#e6c34a" stroke="#8a6d1f" strokeWidth="1.5" />
        <circle cx="106" cy="62" r="26" fill="#e6c34a" stroke="#8a6d1f" strokeWidth="3" />
        <circle cx="106" cy="62" r="19" fill="none" stroke="#8a6d1f" strokeWidth="1.5" opacity="0.7" />
        <path
          d="M106 51l3.2 6.5 7.2-1-5.2 5.2 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.2-5.2 7.2 1z"
          fill="#8a6d1f"
        />
      </>
    ),
  },
  electronics: {
    from: '#eaf3f0',
    to: '#cfe6df',
    body: (
      <>
        <path d="M108 46 126 28" stroke="#5a6b73" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="127" cy="27" r="3.5" fill="#5a6b73" />
        <rect x="32" y="46" width="92" height="48" rx="7" fill="#37474f" />
        <circle cx="56" cy="70" r="15" fill="#eceff1" />
        <circle cx="56" cy="70" r="7" fill="#2f6b5a" />
        <circle cx="92" cy="62" r="8" fill="#f5b942" stroke="#eceff1" strokeWidth="2" />
        <circle cx="112" cy="62" r="8" fill="#f5b942" stroke="#eceff1" strokeWidth="2" />
        <rect x="84" y="76" width="34" height="11" rx="3" fill="#eceff1" />
        <path d="M90 85l6-6" stroke="#2f6b5a" strokeWidth="2" strokeLinecap="round" />
        <path d="M101 84h11" stroke="#90a4ae" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  'fashion-jewellery': {
    from: '#f7edf2',
    to: '#eed2df',
    body: (
      <>
        <path d="M50 36 Q80 82 110 36" stroke="#7a2f52" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="80" cy="66" r="9" fill="#d4af37" stroke="#a8842a" strokeWidth="2" />
        <path d="M80 75v8" stroke="#a8842a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="80" cy="88" r="5" fill="#d4af37" />
        <rect x="123" y="42" width="14" height="14" rx="3" fill="#7a2f52" />
        <rect x="123" y="84" width="14" height="14" rx="3" fill="#7a2f52" />
        <circle cx="130" cy="70" r="16" fill="#ffffff" stroke="#7a2f52" strokeWidth="3" />
        <circle cx="130" cy="70" r="11" fill="none" stroke="#d4af37" strokeWidth="1.5" opacity="0.8" />
        <path d="M130 70v-7M130 70h6" stroke="#7a2f52" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  'home-garden': {
    from: '#f0f4e9',
    to: '#dae7cc',
    body: (
      <>
        <rect x="38" y="58" width="84" height="32" rx="5" fill="#a9713f" />
        <rect x="44" y="64" width="32" height="20" rx="3" fill="#8a5a2b" />
        <rect x="84" y="64" width="32" height="20" rx="3" fill="#8a5a2b" />
        <circle cx="74" cy="74" r="2" fill="#f0e6d2" />
        <circle cx="86" cy="74" r="2" fill="#f0e6d2" />
        <rect x="44" y="90" width="6" height="14" rx="2" fill="#6b4520" />
        <rect x="110" y="90" width="6" height="14" rx="2" fill="#6b4520" />
        <path d="M50 46h16l-2 12H52z" fill="#c9704a" />
        <path d="M58 46v-11" stroke="#3f6b32" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="49" cy="37" rx="7" ry="3.5" transform="rotate(-25 49 37)" fill="#5f8a4a" />
        <ellipse cx="67" cy="35" rx="7" ry="3.5" transform="rotate(25 67 35)" fill="#5f8a4a" />
        <ellipse cx="58" cy="28" rx="6" ry="3" fill="#5f8a4a" />
        <path d="M98 58c-6-9-3-19 6-23 9 4 12 14 6 23z" fill="#2f6b5a" />
      </>
    ),
  },
  'sports-cards': {
    from: '#eaf0f8',
    to: '#d0e0f2',
    body: (
      <>
        <g transform="rotate(-10 70 64)">
          <rect x="46" y="34" width="46" height="64" rx="6" fill="#1f4f8a" />
        </g>
        <g transform="rotate(6 92 64)">
          <rect x="68" y="32" width="46" height="64" rx="6" fill="#3a76b8" />
        </g>
        <rect x="86" y="38" width="46" height="64" rx="6" fill="#ffffff" stroke="#1f4f8a" strokeWidth="3" />
        <circle cx="109" cy="58" r="11" fill="#d4e2f3" stroke="#1f4f8a" strokeWidth="2" />
        <path
          d="M109 51.5l2 4.1 4.5-.7-3.2 3.2.8 4.5-4.1-2.2-4.1 2.2.8-4.5-3.2-3.2 4.5.7z"
          fill="#f5b942"
        />
        <rect x="94" y="76" width="30" height="4" rx="2" fill="#c9d8ee" />
        <rect x="94" y="84" width="20" height="4" rx="2" fill="#c9d8ee" />
      </>
    ),
  },
  'sports-memorabilia': {
    from: '#edf1f6',
    to: '#d6e1ee',
    body: (
      <>
        <path d="M114 28 132 92" stroke="#d9a05b" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M132 92l14 6" stroke="#2b2b2b" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M60 40 76 32h14l16 8 12 10-12 10-6-5v40H66V55l-6 5-12-10z" fill="#c1121f" />
        <path d="M76 32q8 9 16 0" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />
        <text
          x="84"
          y="79"
          textAnchor="middle"
          fontSize="26"
          fontWeight="700"
          fill="#ffffff"
          fontFamily="sans-serif"
        >
          9
        </text>
      </>
    ),
  },
  'cameras-photo': {
    from: '#f1f1f2',
    to: '#dedee3',
    body: (
      <>
        <rect x="40" y="46" width="80" height="48" rx="9" fill="#2f2f33" />
        <rect x="64" y="36" width="28" height="12" rx="4" fill="#2f2f33" />
        <rect x="46" y="52" width="14" height="9" rx="2" fill="#cfd0d6" />
        <circle cx="104" cy="56" r="3.5" fill="#f5b942" />
        <circle cx="96" cy="40" r="3.5" fill="#cfd0d6" />
        <circle cx="80" cy="70" r="18" fill="#4a4a52" stroke="#1a1a1e" strokeWidth="3" />
        <circle cx="80" cy="70" r="10" fill="#1a1a1e" />
        <circle cx="74" cy="64" r="4" fill="#9fd4ff" opacity="0.85" />
      </>
    ),
  },
  'toys-games': {
    from: '#faf1e6',
    to: '#f2dcc2',
    body: (
      <>
        <rect x="38" y="66" width="27" height="27" rx="5" fill="#e05b4a" />
        <rect x="67" y="66" width="27" height="27" rx="5" fill="#3f7fbf" />
        <rect x="52" y="37" width="27" height="27" rx="5" fill="#f5b942" />
        <circle cx="51.5" cy="79.5" r="5" fill="#ffffff" opacity="0.85" />
        <rect x="74" y="74" width="13" height="11" rx="2" fill="#ffffff" opacity="0.85" />
        <path
          d="M65.5 50.5l2.6 5.2 5.7-.8-4.1 4 .9 5.6-5.1-2.7-5.1 2.7.9-5.6-4.1-4 5.7.8z"
          fill="#ffffff"
          opacity="0.9"
        />
        <rect x="98" y="76" width="36" height="13" rx="5" fill="#4a9c8b" />
        <rect x="106" y="67" width="19" height="11" rx="4" fill="#357e70" />
        <circle cx="108" cy="90" r="6" fill="#2b2b2b" />
        <circle cx="126" cy="90" r="6" fill="#2b2b2b" />
        <circle cx="108" cy="90" r="2" fill="#e5e5e5" />
        <circle cx="126" cy="90" r="2" fill="#e5e5e5" />
      </>
    ),
  },
  'tools-hardware': {
    from: '#f4f1ea',
    to: '#e6ddc9',
    body: (
      <>
        <g transform="rotate(-32 80 64)">
          <rect x="76.5" y="42" width="7" height="52" rx="3.5" fill="#d9a05b" />
          <rect x="60" y="30" width="40" height="15" rx="5" fill="#6b7280" />
        </g>
        <g transform="rotate(34 80 64)">
          <rect x="76" y="72" width="8" height="22" rx="4" fill="#e05b4a" />
          <rect x="78" y="44" width="4" height="28" fill="#b0b6bf" />
          <path d="M78 44h4l-2-6z" fill="#8f959e" />
        </g>
      </>
    ),
  },
};

const fallbackScene: ArtScene = {
  from: '#161618',
  to: '#c2410c',
  body: (
    <>
      <g transform="rotate(-40 80 62)">
        <rect x="76.5" y="34" width="7" height="46" rx="3.5" fill="#facc15" />
        <rect x="62" y="24" width="36" height="14" rx="5" fill="#ffffff" />
      </g>
      <rect x="52" y="86" width="56" height="10" rx="4" fill="#facc15" opacity="0.92" />
    </>
  ),
};

/** Flat vector artwork for a catalogue category; falls back to a brand gavel scene. */
export function CategoryArt({ slug, label }: { slug: string; label: string }) {
  const scene = categoryScenes[slug] ?? fallbackScene;
  const [photoFailed, setPhotoFailed] = useState(false);

  if (!photoFailed) {
    return (
      <img
        src={`/categories/${slug}.jpg`}
        alt={label}
        onError={() => setPhotoFailed(true)}
        className="size-full object-cover"
      />
    );
  }

  return (
    <ArtCanvas from={scene.from} to={scene.to} label={label}>
      {scene.body}
    </ArtCanvas>
  );
}

/** Studio scene used by the "start selling" call to action. */
export function SellerStudioArt() {
  return (
    <ArtCanvas from="#fff7e6" to="#fde68a" label="Seller photographing an item for auction">
      <rect x="20" y="76" width="120" height="8" rx="3" fill="#161618" />
      <rect x="28" y="84" width="6" height="22" rx="2" fill="#0b0b0c" />
      <rect x="126" y="84" width="6" height="22" rx="2" fill="#0b0b0c" />
      <rect x="34" y="56" width="36" height="20" rx="2" fill="#f97316" />
      <path d="M34 56l6-12h30l-6 12z" fill="#ea580c" />
      <rect x="38" y="60" width="28" height="4" rx="1" fill="#c2410c" />
      <rect x="94" y="30" width="26" height="42" rx="5" fill="#0b0b0c" />
      <rect x="98" y="35" width="18" height="28" rx="2" fill="#fde047" />
      <circle cx="107" cy="67" r="2.5" fill="#f97316" />
      <path d="M107 74v8" stroke="#27272a" strokeWidth="3" strokeLinecap="round" />
      <path d="M99 92l8-10 8 10" stroke="#27272a" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M74 76c-4-7-2-14 4-17 6 3 8 10 4 17z" fill="#ea580c" />
      <rect x="76" y="66" width="8" height="10" rx="2" fill="#161618" />
    </ArtCanvas>
  );
}
