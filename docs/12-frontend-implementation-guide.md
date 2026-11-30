# Frontend Implementation Guide

<<<<<<< HEAD
**Web stack:** React.js + TypeScript.  
**Mobile stack:** Flutter for Android and iOS.  
**Backend integration:** Laravel 13 REST APIs returning JSON.

## 1. Web frontend architecture

Build the browser application with React.js and TypeScript. Use a maintainable component and feature-based structure. The specific build tool/router should be confirmed against the existing repository before scaffolding; do not introduce Next.js as a requirement. The web client should include:
- Public marketplace pages: homepage, categories, search, listing details and public seller profiles.
- Authenticated buyer, seller and admin application routes.
- Shared design system and reusable form/input components.
- Typed API client functions and TypeScript request/response types aligned with the OpenAPI contract.
- State management appropriate to the existing application; keep server state and local UI state distinct.
- Optional Laravel Broadcasting/Reverb client for live auction updates.
- Protected route UX backed by API authorization; frontend checks are not security boundaries.

## 2. Suggested web route map

```text
/
/categories/:slug
/search
/listings/:slug
/sellers/:storeSlug
/auth/register
/auth/login
/auth/verify-email
/auth/forgot-password
/account
/account/profile
/buyer/watchlist
/buyer/bids
/buyer/orders
/buyer/orders/:orderId
/seller/onboarding
/seller/dashboard
/seller/listings
/seller/listings/new
/seller/listings/:listingId/edit
/seller/orders
/seller/payouts
/seller/subscription
/admin
/admin/users
/admin/listings
/admin/reports
/admin/disputes
/admin/finance
/admin/audit
=======
**Proposed web stack from source:** React.js / Next.js, Tailwind CSS, PWA.  
**Mobile later phase:** React Native.

## 1. Frontend architecture

Use Next.js with:
- Public server-rendered pages for SEO: homepage, categories, listing details and public seller profiles.
- Authenticated application routes for buyer, seller and admin dashboards.
- Shared design system and reusable form/input components.
- Typed GraphQL client generated from the schema.
- Socket.io client for auction updates.
- Server-side authorization checks for protected route data, backed by API authorization.

## 2. Suggested route map

```text
/
 /categories/[slug]
 /search
 /listings/[slug]
 /sellers/[storeSlug]
 /auth/register
 /auth/login
 /auth/verify-email
 /auth/forgot-password
 /account
 /account/profile
 /buyer/watchlist
 /buyer/bids
 /buyer/orders
 /buyer/orders/[orderId]
 /seller/onboarding
 /seller/dashboard
 /seller/listings
 /seller/listings/new
 /seller/listings/[listingId]/edit
 /seller/orders
 /seller/payouts
 /seller/subscription
 /admin
 /admin/users
 /admin/listings
 /admin/reports
 /admin/disputes
 /admin/finance
 /admin/audit
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
```

Route names are proposed and can be adjusted to the final information architecture.

<<<<<<< HEAD
## 3. Suggested React + TypeScript organization

```text
src/
  app/                 # app entry, router and route composition
=======
## 3. Suggested code organization

```text
src/
  app/
    (public)/
    (auth)/
    (buyer)/
    (seller)/
    (admin)/
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
  components/
    ui/
    layout/
    auction/
    listing/
    forms/
    feedback/
  features/
    auth/
    catalogue/
    listings/
    auctions/
    bidding/
    checkout/
    orders/
    shipping/
    subscriptions/
    notifications/
    disputes/
<<<<<<< HEAD
  services/
    api/               # REST client and endpoint functions
    auth/
    realtime/          # optional Laravel broadcasting client
  hooks/
  types/               # API DTOs and shared frontend types
  utils/
  styles/
```

Flutter mobile application should be maintained as its own client project, for example `mobile/`, with feature modules for authentication, marketplace, auctions, bidding, orders, notifications and account management. Both clients consume the same Laravel REST API; do not duplicate business rules in Flutter.

## 4. UI component requirements

Shared web components:
=======
  graphql/
    queries/
    mutations/
    fragments/
  lib/
    api/
    auth/
    validation/
    formatting/
    realtime/
  hooks/
  styles/
  types/
```

## 4. UI component requirements

Shared components:
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
- Header/navigation and footer.
- Search input and filter panel.
- Listing card and listing gallery.
- Auction countdown.
- Current bid display.
<<<<<<< HEAD
- Bid form and proxy-bid form (only when approved).
=======
- Bid form and proxy-bid form.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
- Bid history.
- Seller badge/profile summary.
- Price/fee breakdown.
- Status badge.
- Image uploader.
- Address form.
- Data table with pagination.
- Confirmation dialog.
- Toast/inline error.
- Empty/loading/error states.

<<<<<<< HEAD
Mobile should provide equivalent core buyer/seller workflows using native-feeling Flutter navigation and accessible controls.

## 5. REST API integration

- Keep a centralized typed API client for base URL, headers, authentication, timeouts and error normalization.
- Define TypeScript DTOs from the OpenAPI contract or maintain them with contract tests.
- Validate user input in the client for usability and again in Laravel for security.
- Handle pagination, validation errors, expired authentication and rate limits consistently.
- Avoid placing sensitive values in URLs, local logs or analytics.
- Do not assume a successful HTTP request means a payment is settled; use server-confirmed order/payment state.

## 6. Real-time auction UI

- Display server-provided end time and synchronize countdown using server offset.
- Subscribe only to authorized auction channels when Laravel Broadcasting/Reverb is enabled.
- Handle disconnect/reconnect and refetch the REST auction snapshot after reconnect.
- Do not optimistically display a bid as accepted until Laravel confirms it.
- Show a clear distinction between submitted, accepted and rejected bids.
- Avoid duplicate notifications when broadcast events and REST responses overlap.

## 7. Forms and validation

- Use typed form models and a consistent client validation library if selected by the frontend team.
- Laravel remains authoritative and returns field-level validation errors.
- Preserve safe draft input after recoverable errors.
- Require explicit confirmation for irreversible actions.
- Do not store payment secrets or sensitive identity documents in ordinary browser storage.

## 8. Accessibility and responsive design
=======
## 5. Form handling

- Use schema-based validation shared where possible with backend types.
- Validate user input on client for usability and again on server for security.
- Display field-specific errors.
- Preserve safe draft input after recoverable errors.
- Avoid placing sensitive values in URLs or analytics.
- Use explicit confirmation for irreversible actions.

## 6. Real-time UI

- Display server-provided end time and synchronize countdown using server offset.
- Subscribe only to authorized auction rooms.
- Handle disconnect/reconnect.
- Refetch auction snapshot after reconnect.
- Do not optimistically display a bid as accepted until server confirms.
- Show a clear distinction between submitted, accepted and rejected bids.
- Avoid duplicate notifications when socket events and API responses overlap.

## 7. Accessibility and responsive design
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718

- Target WCAG 2.2 AA for core flows.
- Use semantic HTML and correct labels.
- Ensure keyboard access for bidding, menus, dialogs and filters.
- Provide visible focus states.
- Do not communicate status by colour alone.
<<<<<<< HEAD
- Support reduced motion and usable touch targets.
- Test zoom, screen readers and narrow viewport layouts.
- Apply equivalent accessibility checks to Flutter screens.

## 9. Frontend performance and security

- Optimize and resize uploaded images; use a CDN for public media.
- Lazy-load below-the-fold media and split code by feature/route.
- Never place provider secret keys in web or mobile bundles.
- Do not trust hidden buttons or client-side route guards as authorization.
- Render user-generated content safely and apply an appropriate Content Security Policy.
- Avoid logging personal information in browser/mobile analytics.
- Never cache private account/order data in shared caches.
=======
- Support reduced motion.
- Ensure touch targets and form controls are usable on mobile.
- Test zoom and narrow viewport layouts.

## 8. Frontend performance

- Optimize and resize uploaded images.
- Lazy-load below-the-fold media.
- Use CDN for public media.
- Avoid shipping admin-only code to public pages where possible.
- Use route-level code splitting.
- Monitor Core Web Vitals.
- Cache public catalogue data carefully; never cache private account/order data in shared caches.

## 9. Frontend security

- No provider secret keys in browser bundles.
- Do not trust hidden buttons as authorization.
- Sanitize/render user-generated content safely.
- Apply a restrictive CSP.
- Avoid logging personal information in browser analytics.
- Protect authenticated pages from leaking through public caches.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
