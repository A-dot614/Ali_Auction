export interface ContentSection {
  heading?: string;
  body?: string[];
  bullets?: string[];
  steps?: { title: string; text: string }[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ContentDoc {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  updated?: string;
  sections: ContentSection[];
  faq?: FaqItem[];
}

export const contentDocs: ContentDoc[] = [
  {
    slug: 'about',
    eyebrow: 'Our story',
    title: 'A Canadian auction house, built for Canadians',
    intro:
      'AliAuction.ca started in Toronto with a simple observation: Canadian collectors were bidding on American platforms, in American dollars, paying American premiums. We built the alternative — a CAD-native marketplace where every lot, every invoice and every dispute is handled here at home.',
    sections: [
      {
        heading: 'What we do',
        body: [
          'We connect verified Canadian sellers with buyers in all ten provinces and three territories. Coins, hockey cards, art, antiques, cameras, tools and everyday finds — if it has a story, it belongs in a lot.',
          'Auctions run in real time with transparent bid history. Payments settle in Canadian dollars, and every order includes buyer protection up to $10,000 CAD.',
        ],
      },
      {
        heading: 'How we are different',
        bullets: [
          'CAD-native from the first bid to the final invoice — no currency surprises at checkout.',
          'An 8% buyer premium, published up front, with no hidden processing fees added later.',
          'Verified sellers only: government ID, address and payout account are checked before a first listing goes live.',
          'Escrow on lots over $500, released only after delivery is confirmed.',
          'A Canadian support team that answers in English and French, seven days a week.',
        ],
      },
      {
        heading: 'Where we are going',
        body: [
          'Our roadmap is built with our community: regional pickup hubs in Vancouver, Calgary, Montreal and Halifax, condition reports from independent graders, and a consignment service for estates that would rather hand the whole collection to us.',
        ],
      },
    ],
    faq: [
      {
        question: 'Is AliAuction.ca a Canadian company?',
        answer:
          'Yes. We are incorporated in Ontario, our bank accounts are in CAD, and all invoices are issued under Canadian tax rules.',
      },
      {
        question: 'How do you verify sellers?',
        answer:
          'Sellers submit government-issued ID, proof of address and a payout account. High-value categories additionally require proof of ownership for each lot.',
      },
    ],
  },
  {
    slug: 'how-it-works',
    eyebrow: 'For buyers and sellers',
    title: 'How AliAuction.ca works',
    intro:
      'From your first bid to the moment the parcel lands on your doorstep, here is exactly what happens — and what it costs.',
    sections: [
      {
        heading: 'Buying in four steps',
        steps: [
          {
            title: 'Create your account',
            text: 'Sign up free, confirm your email, and add a Canadian shipping address. You can browse without an account, but you need one to bid.',
          },
          {
            title: 'Find your lot',
            text: 'Browse by category or search by keyword, condition, province and price. Save anything interesting to your watchlist to follow its countdown.',
          },
          {
            title: 'Place your bid',
            text: 'Enter a bid at or above the minimum next bid. Every auction has a published increment. If someone outbids you, we email you immediately.',
          },
          {
            title: 'Pay and receive',
            text: 'Win the lot and you get an invoice within minutes. Pay by card or Interac e-Transfer; escrow is used automatically for lots over $500.',
          },
        ],
      },
      {
        heading: 'Proxy bidding, explained',
        body: [
          'Set the maximum you are willing to pay and let the system bid for you, one increment at a time. Your maximum stays private. If a rival bids higher, we bid again on your behalf until your limit is reached.',
          'If two bidders set the same maximum, the bid placed first wins — the rule is published, not decided after the fact.',
        ],
      },
      {
        heading: 'Anti-sniping protection',
        body: [
          'Any bid placed in the final two minutes extends the auction by three minutes, up to five extensions. Nobody loses a lot because of a slow connection, and sellers get the true market price.',
        ],
      },
      {
        heading: 'Selling in four steps',
        steps: [
          {
            title: 'Apply to sell',
            text: 'Complete seller verification — ID, address and payout account. Most applications are reviewed within one business day.',
          },
          {
            title: 'Create your listing',
            text: 'Add photos, an honest condition note and shipping terms. Our checklist helps you avoid the disputes that cost sellers the most.',
          },
          {
            title: 'Go live',
            text: 'Choose your start price, reserve and duration. Listings are reviewed for prohibited items before publication.',
          },
          {
            title: 'Get paid',
            text: 'Buyer pays, we hold funds in escrow, you ship with tracking. Payouts land in your bank account two business days after delivery.',
          },
        ],
      },
    ],
  },
  {
    slug: 'fees-protection',
    eyebrow: 'Transparent pricing',
    title: 'Fees and buyer protection',
    intro:
      'One premium for buyers, one commission for sellers, and nothing invented at checkout. Here is the complete schedule.',
    sections: [
      {
        heading: 'Buyer fees',
        bullets: [
          'Buyer premium: 8% of the hammer price, shown on every lot page and on your invoice.',
          'Shipping: charged at the exact rate agreed in the listing — we never mark it up.',
          'Payment processing: included in the buyer premium. No separate card fee.',
          'Escrow: free on lots over $500, funded from the buyer premium.',
        ],
      },
      {
        heading: 'Seller fees',
        bullets: [
          'Commission: 5% of the hammer price when the lot sells.',
          'Listing fees: none. You only pay when your item sells.',
          'Reserve fee: none for the first reserve per month; $5 CAD for each additional reserve lot.',
          'Payouts: free bank transfer within Canada, two business days after confirmed delivery.',
        ],
      },
      {
        heading: 'What buyer protection covers',
        body: [
          'If a lot arrives materially different from its description — wrong item, undisclosed damage, or it never arrives — you are covered up to $10,000 CAD.',
        ],
        bullets: [
          'Report the problem within 72 hours of delivery with photos.',
          'Keep the packaging; carriers may require an inspection.',
          'We refund to your original payment method once the claim is approved.',
          'Counterfeit items are covered for 30 days after delivery, inspected by an independent authenticator.',
        ],
      },
      {
        heading: 'Worked example',
        body: [
          'A lot hammers at $1,000 CAD with $25 shipping. The buyer pays $1,000 + $80 premium + $25 shipping = $1,105. The seller receives $1,000 − $50 commission = $950, paid after delivery is confirmed.',
        ],
      },
    ],
  },
  {
    slug: 'help',
    eyebrow: 'Help centre',
    title: 'Answers, fast',
    intro:
      'The questions our support team answers most often. If yours is not here, write to support@aliauction.ca and a human replies within one business day.',
    sections: [
      {
        heading: 'Before you contact us',
        body: [
          'Most account, bidding and shipping questions are answered below. For an order-specific issue, include your order number so we can look it up immediately.',
        ],
      },
    ],
    faq: [
      {
        question: 'Why was my bid rejected?',
        answer:
          'The usual reasons are: the bid was below the minimum next bid, the auction had already closed, your email was not verified, or the bid landed in the same second as another bid at the same amount. The error message on screen tells you which one applies.',
      },
      {
        question: 'Can I cancel a bid?',
        answer:
          'Bids are binding. We cancel only for a clear typo (for example an extra zero) reported within 15 minutes, or when the listing description is materially wrong.',
      },
      {
        question: 'How do I know a seller is legitimate?',
        answer:
          'Verified sellers carry a badge on their storefront. Verification includes government ID, address and payout account checks. Sellers with three upheld disputes are suspended pending review.',
      },
      {
        question: 'When does my card get charged?',
        answer:
          'Winning bidders are charged when the invoice is issued, minutes after the auction closes. Escrow releases to the seller only after delivery is confirmed.',
      },
      {
        question: 'Can I combine shipping?',
        answer:
          'Yes, when lots come from the same seller. Message the seller before paying and they can issue a combined invoice.',
      },
      {
        question: 'Do you ship to the United States?',
        answer:
          'Some sellers do. Filter by shipping destination on the search page, or ask the seller before bidding. Cross-border lots are marked with the applicable duties.',
      },
      {
        question: 'How do I delete my account?',
        answer:
          'Account settings → Security → Delete account. Open orders and disputes must be settled first. Data required for tax and dispute records is retained as described in our privacy policy.',
      },
    ],
  },
  {
    slug: 'contact',
    eyebrow: 'Contact',
    title: 'Talk to a person',
    intro:
      'Our team is in Toronto and answers seven days a week, in English and French. Average first response: under four business hours.',
    sections: [
      {
        heading: 'Support hours',
        bullets: [
          'Monday to Friday: 8:00 am – 8:00 pm ET',
          'Saturday and Sunday: 10:00 am – 6:00 pm ET',
          'Auction-night line stays open until the last lot closes.',
        ],
      },
      {
        heading: 'Where to write',
        bullets: [
          'General support: support@aliauction.ca',
          'Disputes and claims: trust@aliauction.ca',
          'Seller onboarding: sellers@aliauction.ca',
          'Press and partnerships: hello@aliauction.ca',
        ],
      },
      {
        heading: 'Mailing address',
        body: ['AliAuction.ca — 120 Adelaide Street West, Suite 2500, Toronto, ON M5H 1T1, Canada'],
      },
    ],
  },
  {
    slug: 'buying-guide',
    eyebrow: 'Buyer guide',
    title: 'How to bid well',
    intro:
      'A short, practical guide to winning the lots you want without overpaying — written by people who run auctions every day.',
    sections: [
      {
        heading: 'Before the auction',
        bullets: [
          'Read the condition note twice and zoom every photo. Ask the seller a question early; answers are public and help other buyers too.',
          'Check the shipping cost and whether pickup is available in your city.',
          'Decide your maximum before you bid, and write it down. Emotion is expensive.',
        ],
      },
      {
        heading: 'During the auction',
        bullets: [
          'Place a proxy bid at your true maximum rather than bidding in small steps.',
          'Watch the clock: bids inside the final two minutes extend the auction by three.',
          'Do not chase an increment war past your written maximum.',
        ],
      },
      {
        heading: 'After you win',
        bullets: [
          'Pay within 48 hours to keep your buyer rating clean.',
          'Confirm the address before paying; changes after dispatch are not possible.',
          'Inspect on arrival and report any problem within 72 hours.',
        ],
      },
    ],
  },
  {
    slug: 'selling-guide',
    eyebrow: 'Seller guide',
    title: 'How to sell for more',
    intro:
      'Listings that photograph well and describe honestly sell for more and dispute less. Here is the checklist our top sellers use.',
    sections: [
      {
        heading: 'Photograph like a catalogue',
        steps: [
          { title: 'Light it softly', text: 'Daylight from a window, no flash. Two angles minimum, six for anything over $200.' },
          { title: 'Show the flaws', text: 'Chips, creases and wear photographed up close reduce disputes and build trust.' },
          { title: 'Add scale', text: 'A coin, ruler or hand next to the item answers the most common buyer question.' },
        ],
      },
      {
        heading: 'Write a listing that converts',
        bullets: [
          'Lead with what it is, then why it matters: maker, year, edition, provenance.',
          'State condition plainly, including what is missing.',
          'Publish shipping cost and handling time — surprise shipping kills conversion.',
          'Start low with a reserve you can live with, or start at your minimum with no reserve.',
        ],
      },
      {
        heading: 'After the sale',
        bullets: [
          'Ship within two business days and upload the tracking number.',
          'Pack to survive a two-metre drop; use a box in a box for fragile lots.',
          'Payouts arrive two business days after delivery is confirmed.',
        ],
      },
    ],
  },
  {
    slug: 'shipping-returns',
    eyebrow: 'Policies',
    title: 'Shipping and returns',
    intro:
      'Who ships, who pays, and what happens when a parcel goes missing. Short version: the seller ships tracked, the buyer pays the published rate, and we cover loss in transit.',
    sections: [
      {
        heading: 'Shipping',
        bullets: [
          'Sellers ship within two business days of cleared payment.',
          'All domestic parcels require tracking; Canada Post, Purolator and UPS are supported.',
          'Combined shipping is available for lots from the same seller.',
          'Large or fragile items may be pickup-only; this is stated on the lot page.',
        ],
      },
      {
        heading: 'Returns',
        bullets: [
          'All sales are final unless the item is materially not as described.',
          'Claims must include photos and be raised within 72 hours of delivery.',
          'Approved claims are refunded in full, including the buyer premium and shipping.',
          'Return shipping is paid by the seller when the claim is upheld.',
        ],
      },
      {
        heading: 'Lost or damaged parcels',
        body: [
          'Open a dispute from the order page and we will file the carrier claim on your behalf. Escrow funds stay frozen until the claim resolves, so neither side is left waiting on the carrier.',
        ],
      },
    ],
  },
  {
    slug: 'prohibited-items',
    eyebrow: 'Policies',
    title: 'What you cannot sell',
    intro:
      'We remove listings that are illegal in Canada or that put buyers and carriers at risk. This list is not exhaustive — when in doubt, ask before you list.',
    sections: [
      {
        heading: 'Not permitted, ever',
        bullets: [
          'Firearms, ammunition, prohibited weapons and replica firearms.',
          'Live animals, animal parts restricted under CITES, and ivory of any kind.',
          'Prescription drugs, cannabis, tobacco and vaping products.',
          'Counterfeit goods, replica designer items and forged autographs.',
          'Stolen property or items with removed serial numbers.',
          'Hazardous materials, recalled products and child car seats.',
          'Personal data, accounts, tickets to unlicensed events and lottery tickets.',
        ],
      },
      {
        heading: 'Restricted categories',
        body: [
          'Cultural property, archaeological finds and Indigenous artefacts require documented provenance and, where applicable, export permits. Our trust team reviews each of these lots before publication.',
        ],
      },
      {
        heading: 'Enforcement',
        body: [
          'First offence: listing removed and a written warning. Second: selling privileges suspended for 30 days. Third: permanent removal. Illegal items are reported to the appropriate authority.',
        ],
      },
    ],
  },
  {
    slug: 'dispute-policy',
    eyebrow: 'Trust and safety',
    title: 'How disputes are resolved',
    intro:
      'Most problems are a message away from being solved. When they are not, this is the process, the timelines and the evidence we look at.',
    sections: [
      {
        heading: 'The process',
        steps: [
          { title: 'Message the other party', text: 'Open the order and send a message. Sellers resolve most issues within 48 hours.' },
          { title: 'Open a dispute', text: 'If no resolution, open a dispute within 72 hours of delivery — or 14 days after the expected delivery date.' },
          { title: 'Submit evidence', text: 'Photos of the item, packaging and label, plus the listing description you relied on.' },
          { title: 'Decision', text: 'Our trust team decides within five business days. Escrow funds are frozen until then.' },
        ],
      },
      {
        heading: 'Outcomes',
        bullets: [
          'Full refund including premium and shipping when the item is materially not as described.',
          'Partial refund when the difference is minor and the buyer keeps the item.',
          'No refund when the listing accurately described the flaw.',
          'Account suspension for repeat or fraudulent claims in either direction.',
        ],
      },
      {
        heading: 'Appeals',
        body: [
          'Either party may appeal once within seven days of a decision, with new evidence. Appeals are reviewed by a different trust agent.',
        ],
      },
    ],
  },
  {
    slug: 'privacy',
    eyebrow: 'Legal',
    title: 'Privacy policy',
    intro:
      'We collect what we need to run an auction, we keep it in Canada where we can, and we never sell personal data. This summary is written to be readable; the full policy follows the same structure.',
    updated: 'November 2026',
    sections: [
      {
        heading: 'What we collect',
        bullets: [
          'Account data: name, email, password hash, province and shipping address.',
          'Verification data for sellers: government ID images and payout details, encrypted at rest.',
          'Activity data: bids, watchlists, listings viewed and messages exchanged.',
          'Payment data: handled by our PCI-DSS processor; we store only the last four digits.',
        ],
      },
      {
        heading: 'How we use it',
        bullets: [
          'To run auctions, issue invoices and deliver notifications you asked for.',
          'To prevent fraud, enforce bidding rules and resolve disputes.',
          'To meet Canadian tax, anti-money-laundering and consumer protection obligations.',
        ],
      },
      {
        heading: 'Your rights',
        body: [
          'You can access, correct or export your data from account settings, and request deletion by writing to privacy@aliauction.ca. We respond within 30 days as required by PIPEDA.',
        ],
      },
      {
        heading: 'Retention',
        body: [
          'Order and tax records are kept for seven years. Verification documents are deleted 90 days after an account closes, unless a dispute or legal hold applies.',
        ],
      },
    ],
  },
  {
    slug: 'terms',
    eyebrow: 'Legal',
    title: 'Terms of use',
    intro:
      'These terms form the agreement between you and AliAuction.ca when you use the marketplace. Bidding creates a binding contract to buy.',
    updated: 'November 2026',
    sections: [
      {
        heading: 'Your account',
        bullets: [
          'You must be 18 or older and able to form a binding contract in your province.',
          'One account per person; accounts are not transferable.',
          'You are responsible for activity under your credentials.',
        ],
      },
      {
        heading: 'Bidding and contracts',
        bullets: [
          'A bid is an irrevocable offer to buy at that price, subject to the published increment and reserve.',
          'When an auction closes, the highest valid bid forms a contract between buyer and seller.',
          'Retracting a bid is permitted only in the cases described in the help centre.',
        ],
      },
      {
        heading: 'Fees and payment',
        bullets: [
          'Buyers pay the hammer price, the 8% premium and published shipping.',
          'Sellers pay 5% commission on sold lots.',
          'Invoices are due within 48 hours; unpaid invoices may lead to suspension.',
        ],
      },
      {
        heading: 'Liability and governing law',
        body: [
          'The marketplace is provided as-is; our aggregate liability is limited to the fees you paid in the previous twelve months. These terms are governed by the laws of Ontario and the federal laws of Canada applicable there.',
        ],
      },
    ],
  },
  {
    slug: 'cookies',
    eyebrow: 'Legal',
    title: 'Cookie notice',
    intro:
      'We use a small number of cookies and nothing else tracks you across other websites.',
    updated: 'November 2026',
    sections: [
      {
        heading: 'Essential cookies',
        body: [
          'Session and CSRF cookies keep you signed in and protect forms. The marketplace cannot function without them.',
        ],
      },
      {
        heading: 'Preference cookies',
        body: [
          'Remember your last search filters, language and dismissed notices. Expire after twelve months.',
        ],
      },
      {
        heading: 'Analytics',
        body: [
          'Aggregated, IP-truncated page counts used to fix what is broken. No advertising pixels, no cross-site profiles, no data sold to third parties.',
        ],
      },
    ],
  },
];

export const contentBySlug = new Map(contentDocs.map((doc) => [doc.slug, doc]));

export const footerLinks: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: 'Marketplace',
    links: [
      { label: 'Browse auctions', to: '/search' },
      { label: 'Categories', to: '/categories' },
      { label: 'Collector shop', to: '/shop' },
      { label: 'Ending soon', to: '/search?sort=ending_soon' },
      { label: 'New listings', to: '/search?sort=newest' },
    ],
  },
  {
    title: 'Buying',
    links: [
      { label: 'How it works', to: '/how-it-works' },
      { label: 'Buyer guide', to: '/buying-guide' },
      { label: 'Fees & protection', to: '/fees-protection' },
      { label: 'Shipping & returns', to: '/shipping-returns' },
    ],
  },
  {
    title: 'Selling',
    links: [
      { label: 'Start selling', to: '/seller/onboarding' },
      { label: 'Seller guide', to: '/selling-guide' },
      { label: 'Prohibited items', to: '/prohibited-items' },
      { label: 'Dispute policy', to: '/dispute-policy' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About us', to: '/about' },
      { label: 'Help centre', to: '/help' },
      { label: 'Contact', to: '/contact' },
      { label: 'Privacy', to: '/privacy' },
    ],
  },
];
