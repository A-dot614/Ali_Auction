import pathlib, hashlib, re

PALETTES = [
    ('#f7f1e3', '#efe4cd', '#8a6a2f'),   # parchment
    ('#eef3ee', '#dbe7dd', '#2f6b57'),   # sage
    ('#f5f0ea', '#e6d9cd', '#8c5a3c'),   # clay
    ('#eef1f6', '#dbe2ee', '#3c5478'),   # slate blue
    ('#f8f2f2', '#ecdcdf', '#8a3f4d'),   # rose
    ('#f3f2e9', '#e3e1cf', '#5f6b3a'),   # olive
]

def initials(name: str) -> str:
    words = [w for w in re.split(r'[-_\s]+', name) if w and not w.isdigit()]
    if not words:
        return 'AL'
    if len(words) == 1:
        return words[0][:2].upper()
    return (words[0][0] + words[1][0]).upper()

def make_svg(name: str) -> str:
    h = int(hashlib.sha1(name.encode()).hexdigest(), 16)
    bg1, bg2, accent = PALETTES[h % len(PALETTES)]
    mono = initials(name)
    tilt = (h % 7) - 3
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900" role="img">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{bg1}"/>
      <stop offset="1" stop-color="{bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="55%">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="pedestal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{accent}" stop-opacity="0.10"/>
      <stop offset="1" stop-color="{accent}" stop-opacity="0.02"/>
    </linearGradient>
    <pattern id="grain" width="30" height="30" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="1.15" fill="{accent}" opacity="0.10"/>
    </pattern>
  </defs>

  <rect width="1200" height="900" fill="url(#bg)"/>
  <rect width="1200" height="900" fill="url(#grain)"/>
  <rect width="1200" height="900" fill="url(#glow)"/>

  <rect x="46" y="46" width="1108" height="808" rx="10" fill="none" stroke="{accent}" stroke-opacity="0.18" stroke-width="1.5"/>
  <rect x="64" y="64" width="1072" height="772" rx="6" fill="none" stroke="{accent}" stroke-opacity="0.09" stroke-width="1"/>

  <path d="M340 640 h520 a40 40 0 0 1 0 80 h-520 a40 40 0 0 1 0 -80 z" fill="url(#pedestal)"/>
  <ellipse cx="600" cy="646" rx="250" ry="34" fill="{accent}" opacity="0.10"/>

  <circle cx="600" cy="420" r="238" fill="#ffffff" opacity="0.55"/>
  <circle cx="600" cy="420" r="238" fill="none" stroke="{accent}" stroke-opacity="0.30" stroke-width="1.6"/>
  <circle cx="600" cy="420" r="206" fill="none" stroke="{accent}" stroke-opacity="0.16" stroke-width="1"/>

  <text x="600" y="420" transform="rotate({tilt} 600 420)" text-anchor="middle" dominant-baseline="central"
        font-family="Georgia, 'Times New Roman', serif" font-size="230" letter-spacing="6"
        fill="{accent}" fill-opacity="0.82">{mono}</text>

  <g fill="{accent}" opacity="0.55">
    <circle cx="558" cy="566" r="3.5"/>
    <circle cx="600" cy="566" r="3.5"/>
    <circle cx="642" cy="566" r="3.5"/>
  </g>

  <g stroke="{accent}" stroke-opacity="0.22" stroke-width="1.4">
    <path d="M120 120 h34 M120 120 v34"/>
    <path d="M1080 120 h-34 M1080 120 v34"/>
    <path d="M120 780 h34 M120 780 v-34"/>
    <path d="M1080 780 h-34 M1080 780 v-34"/>
  </g>
</svg>
'''

root = pathlib.Path('/home/bilal/development/ALI_Auction/backend/storage/app/public')
count = 0
for folder in ['demo', 'shop']:
    for f in sorted((root / folder).glob('*.svg')):
        f.write_text(make_svg(f.stem), encoding='utf-8')
        count += 1
print('regenerated', count, 'files')
