export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  meta?: {
    request_id?: string;
  };
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ApiMeta {
  request_id?: string;
  pagination?: PaginationMeta;
  token?: string;
  verification_url?: string;
  [key: string]: unknown;
}

export interface ApiListResponse<T> {
  data: T[];
  meta: ApiMeta;
}

export interface ApiSingleResponse<T> {
  data: T;
  meta: ApiMeta;
}

export interface AuthResponse {
  data: User;
  meta: ApiMeta & { token: string };
}

export interface User {
  id: number;
  name: string;
  email: string;
  status: string;
  email_verified_at: string | null;
  roles?: string[];
  phone?: string | null;
  province_code?: string | null;
  created_at: string;
}

export interface UpdateProfilePayload {
  name?: string;
  display_name?: string;
  phone?: string | null;
  province_code?: string | null;
  bio?: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface ListingImage {
  id: number;
  path: string;
  url: string;
  is_primary: boolean;
}

export interface SellerSummary {
  id: number;
  store_name: string;
  store_slug: string;
  user?: Pick<User, 'id' | 'name'>;
}

export interface Listing {
  id: number;
  title: string;
  slug: string;
  description: string;
  condition: string;
  status: string;
  currency: string;
  location_city: string | null;
  location_province: string | null;
  shipping_available: boolean;
  pickup_available: boolean;
  shipping_cost_minor: number;
  shipping_service?: string | null;
  shipping_days?: number | null;
  returns_accepted?: boolean;
  return_days?: number | null;
  return_policy?: string | null;
  published_at: string | null;
  created_at: string;
  images: ListingImage[];
  category?: Category;
  seller?: SellerSummary;
  auction?: Auction | null;
}

export interface Auction {
  id: number;
  status: string;
  currency: string;
  starting_price_minor: number;
  current_price_minor: number;
  minimum_next_bid_minor: number;
  buy_now_price_minor?: number | null;
  allow_offers?: boolean;
  has_reserve: boolean;
  reserve_met: boolean;
  starts_at: string;
  ends_at: string;
  closed_at: string | null;
  bid_count?: number;
  winning_bid_id: number | null;
  is_open: boolean;
  server_time: string;
  listing?: Listing;
}

export interface Bid {
  id: number;
  amount_minor: number;
  currency: string;
  bid_type: 'manual' | 'proxy';
  accepted_at: string;
  bidder: { id: number; display_name: string };
  is_mine?: boolean;
  created_at?: string;
}

/** Shape returned by GET /me/bids — a scoped summary, not the public bid resource. */
export interface MyBid {
  id: number;
  amount_minor: number;
  currency: string;
  bid_type: 'manual' | 'proxy';
  accepted_at: string;
  auction_id: number;
  auction_status: string;
  listing_title: string | null;
  listing_slug: string | null;
  is_leading: boolean;
}

export interface Payment {
  id: number;
  provider: string;
  status: string;
  amount_minor: number;
  currency: string;
  checkout_url: string | null;
  captured_at: string | null;
  created_at: string;
  payment_method?: {
    id: number;
    brand: string;
    last4: string;
    label: string;
  } | null;
}

export interface CheckoutResponse {
  payment: Payment;
  checkout_url: string;
}

export interface Order {
  id: number;
  tracking_reference: string;
  status: string;
  payment_status: string;
  shipping_status: string;
  currency: string;
  hammer_price_minor: number;
  subtotal_minor: number;
  discount_minor?: number;
  coupon_code?: string | null;
  total_minor: number;
  paid_at: string | null;
  created_at: string;
  items?: { id: number; title: string; unit_price_minor: number; quantity: number }[];
  fee_lines?: { fee_code: string; description: string; amount_minor: number }[];
  auction?: Auction;
  buyer?: { id: number; name: string; email: string } | null;
  seller?: { id: number; store_name: string } | null;
  has_feedback?: boolean;
}

export interface SellerProfile {
  id: number;
  store_name: string;
  store_slug: string;
  description: string | null;
  display_name?: string;
  location_city?: string | null;
  location_province?: string | null;
  status: string;
  seller_type?: 'individual' | 'business' | 'institutional' | string;
  legal_name?: string | null;
  verification_status?: string;
  created_at?: string;
}

export interface SellerProfilePayload {
  seller_type: 'individual' | 'business' | 'institutional';
  store_name: string;
  legal_name?: string | null;
  description?: string | null;
}

export interface SellerProfileUpdatePayload {
  store_name?: string;
  description?: string | null;
  legal_name?: string | null;
}

export interface PayoutAccount {
  provider: string;
  onboarding_status: string;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  onboarding_completed_at: string | null;
  configured: boolean;
  payout_release_approved: boolean;
}

export interface BuyerDashboard {
  active_bids: number;
  leading_bids: number;
  won_auctions: number;
  orders_total: number;
  orders_awaiting_payment: number;
  unread_notifications: number;
  watchlist_count: number;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

/** Keys returned by GET /notifications/preferences; unknown additive keys are preserved. */
export interface NotificationPreferences {
  email_enabled: boolean;
  outbid: boolean;
  auction_result: boolean;
  auction_extended: boolean;
  payment: boolean;
  shipping: boolean;
  dispute: boolean;
  marketing: boolean;
  [key: string]: boolean | undefined;
}

export interface Shipment {
  id: number;
  order_id: number;
  carrier: string;
  tracking_number: string | null;
  status: string;
  shipped_at: string | null;
  delivered_at: string | null;
  created_at: string;
  label_path?: string | null;
}

export interface ShipmentPayload {
  carrier: string;
  tracking_number: string;
  status: string;
  label_path?: string | null;
}

export interface DisputeMessage {
  id: number;
  user_id: number;
  body: string;
  created_at: string;
}

export interface Dispute {
  id: number;
  order_id: number;
  reason_code: string;
  description: string;
  status: string;
  resolution?: string | null;
  resolved_at?: string | null;
  created_at: string;
  messages?: DisputeMessage[];
}

export interface DisputePayload {
  reason_code: 'item_not_as_described' | 'not_received' | 'damaged' | 'other' | string;
  description: string;
}

export interface DisputeResolutionPayload {
  resolution: string;
  status: 'resolved' | 'rejected';
}

export interface MetricPoint {
  label: string;
  value: number;
}

export interface MetricSeries {
  labels: string[];
  values: number[];
}

/** Metrics are computed by the API from the seller's own database rows. */
export interface SellerDashboard {
  listings_total: number;
  listings_published: number;
  listings_pending_review: number;
  auctions_active: number;
  auctions_ended: number;
  auctions_sold: number;
  bids_received: number;
  unique_bidders: number;
  orders_total: number;
  gmv_minor: number;
  pending_payout_minor: number;
  open_disputes: number;
  [key: string]: unknown;
}

export interface SellerAnalytics extends SellerDashboard {
  sell_through_rate: number;
  sales_by_month: { month: string; orders: number; gmv_minor: number }[];
  top_listings: {
    listing_id: number;
    title: string | null;
    status?: string;
    bid_count: number;
    current_price_minor?: number;
    hammer_price_minor: number;
  }[];
  /** Legacy/alternate series shapes tolerated by the renderer. */
  revenue_by_month?: MetricPoint[] | MetricSeries;
  auctions_by_status?: MetricPoint[] | MetricSeries;
}

export type SellerOrder = Order & {
  buyer_name?: string;
  seller_name?: string;
};

export type SellerAuction = Auction & {
  listing_title?: string;
  seller_store_name?: string;
};

export interface SellerPayout {
  amount_minor: number;
  status: string;
  created_at: string;
  id?: number;
  currency?: string;
  paid_at?: string | null;
  description?: string | null;
  [key: string]: unknown;
}

export interface AdminVerification {
  id: number;
  user: { id: number; name: string | null; email: string | null } | null;
  store_name: string | null;
  verification_status: string;
  status: string;
  created_at: string;
  seller_id?: number;
  user_name?: string;
  submitted_at?: string | null;
  [key: string]: unknown;
}

export interface VerificationDocument {
  id: number;
  document_type: string;
  status: string;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  rejection_reason: string | null;
  submitted_at: string | null;
  reviewed_at: string | null;
}

export type VerificationReviewStatus = 'approved' | 'rejected' | 'resubmission_required';

export interface VerificationReviewPayload {
  status: VerificationReviewStatus;
  reason: string;
}

export interface FailedJob {
  id: number | string;
  queue?: string;
  exception?: string;
  failed_at?: string;
  created_at?: string;
  payload?: string | Record<string, unknown>;
  [key: string]: unknown;
}

export interface AdminPayment extends Payment {
  order_id?: number;
  order_reference?: string;
  buyer_name?: string;
}

export interface Refund {
  id: number;
  payment_id?: number;
  amount_minor: number;
  currency?: string;
  status: string;
  reason?: string;
  created_at?: string;
  [key: string]: unknown;
}

export interface RefundPayload {
  amount_minor: number;
  reason: string;
  idempotency_key: string;
}

export interface UserStatusPayload {
  status: 'pending_verification' | 'active' | 'suspended' | 'closed' | string;
  reason: string;
}

export interface AssistantAction {
  label: string;
  href: string;
}

export interface AssistantSource {
  label: string;
  href: string;
}

export interface AssistantChatPayload {
  message: string;
  page?: string;
}

export interface AssistantReply {
  reply: string;
  intent: string;
  suggestions: string[];
  actions: AssistantAction[];
  sources: AssistantSource[];
  context: {
    authenticated: boolean;
    live_auctions: number;
    page: string;
  };
}


export interface PaymentMethod {
  id: number;
  brand: string;
  last4: string;
  exp_month: number;
  exp_year: number;
  holder_name: string | null;
  billing_postal: string | null;
  is_default: boolean;
  label: string;
  created_at: string | null;
}

export interface PaymentMethodPayload {
  card_number: string;
  exp_month: number;
  exp_year: number;
  cvc: string;
  holder_name: string;
  billing_postal?: string;
  is_default?: boolean;
}

export type OfferStatus = 'pending' | 'countered' | 'accepted' | 'declined' | 'withdrawn' | 'expired';

export interface Offer {
  id: number;
  auction_id: number;
  amount_minor: number;
  counter_amount_minor: number | null;
  currency: string;
  status: OfferStatus;
  message: string | null;
  order_id: number | null;
  created_at: string;
  expires_at: string | null;
  is_mine: boolean;
  buyer: { id: number; name: string } | null;
  listing: { id: number; title: string; slug: string; image: string | null } | null;
}

export interface ConversationSummary {
  id: number;
  subject: string;
  unread_count: number;
  last_message_at: string | null;
  other_party: { id: number | null | undefined; name: string | null | undefined } | null;
  listing: { id: number; title: string; slug: string; image?: string | null } | null;
}

export interface ConversationMessage {
  id: number;
  body: string;
  sender_id?: number;
  sender_name?: string | null;
  is_mine: boolean;
  created_at: string;
}

export interface ConversationDetail {
  id: number;
  subject: string | null;
  other_party: { id: number | null | undefined; name: string | null | undefined } | null;
  listing: { id: number; title: string; slug: string } | null;
  messages: ConversationMessage[];
}

export interface SavedSearch {
  id: number;
  name: string;
  query: Record<string, string>;
  notify: boolean;
  created_at?: string;
}

export interface SellerFeedbackSummary {
  average: number;
  count: number;
  items: {
    id: number;
    rating: number;
    comment: string | null;
    buyer: string | null;
    created_at: string | null;
  }[];
}

export interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  listings_count: number;
}

export interface AdminRole {
  slug: string;
  name: string;
  permissions_count: number;
}

export interface AdminSettings {
  values: Record<string, string | number | boolean | null>;
  payment_gateway: string;
  environment: string;
}

export interface AdminCoupon {
  id: number;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_order_minor: number;
  max_uses: number | null;
  uses: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
}

export interface DemoAccount {
  label: string;
  role: string;
  email: string;
  password: string;
}
