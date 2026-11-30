import { ApiClientError, api, tokenStore } from './client';
import type {
  AdminCategory,
  AdminCoupon,
  AdminPayment,
  AdminRole,
  AdminSettings,
  ConversationDetail,
  ConversationSummary,
  DemoAccount,
  Offer,
  PaymentMethod,
  PaymentMethodPayload,
  SavedSearch,
  SellerFeedbackSummary,
  AdminVerification,
  ApiListResponse,
  ApiSingleResponse,
  AssistantChatPayload,
  AssistantReply,
  AuthResponse,
  Auction,
  Bid,
  BuyerDashboard,
  Category,
  CheckoutResponse,
  Dispute,
  DisputePayload,
  DisputeResolutionPayload,
  FailedJob,
  Listing,
  MyBid,
  Notification,
  NotificationPreferences,
  Order,
  Payment,
  PayoutAccount,
  Refund,
  RefundPayload,
  SellerAnalytics,
  SellerAuction,
  SellerDashboard,
  SellerOrder,
  SellerPayout,
  SellerProfile,
  SellerProfilePayload,
  SellerProfileUpdatePayload,
  Shipment,
  ShipmentPayload,
  UpdateProfilePayload,
  User,
  UserStatusPayload,
  VerificationDocument,
  VerificationReviewPayload,
} from '../../types/api';

export interface LoginPayload {
  email: string;
  password: string;
  device_name?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  account_type: 'buyer' | 'seller';
  phone?: string;
  store_name?: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export interface LoginChallenge {
  mfa_required: true;
  challenge_token: string;
  message?: string;
}

export type LoginResult = { user: User; token: string } | LoginChallenge;

export interface MfaStatus {
  enabled: boolean;
  enrolled: boolean;
  required: boolean;
  confirmed_at: string | null;
}

export interface MfaEnrollment {
  secret: string;
  provisioning_uri: string;
}

export interface MfaConfirmation {
  enabled: true;
  recovery_codes: string[];
}

export interface MfaVerifyPayload {
  challenge_token: string;
  code?: string;
  recovery_code?: string;
}


export interface BidPayload {
  amount_minor: number;
  currency: string;
  idempotency_key: string;
}

export interface ProxyBidPayload {
  maximum_minor: number;
  currency: string;
  idempotency_key: string;
}

export interface UpdateListingPayload {
  title?: string;
  description?: string;
  condition?: string;
  category_id?: number;
  starting_price_minor?: number;
  reserve_price_minor?: number | null;
  starts_at?: string;
  ends_at?: string;
  location_city?: string | null;
  location_province?: string | null;
  shipping_available?: boolean;
  pickup_available?: boolean;
  shipping_cost_minor?: number;
}

export interface AdminQueryParams {
  q?: string;
  status?: string;
  page?: number;
  per_page?: number;
  [key: string]: string | number | undefined;
}

function compactParams(params: AdminQueryParams): Record<string, string | number> {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== ''),
  ) as Record<string, string | number>;
}

export const assistantApi = {
  async chat(payload: AssistantChatPayload, signal?: AbortSignal): Promise<AssistantReply> {
    const { data } = await api.post<ApiSingleResponse<AssistantReply>>('/assistant/chat', payload, {
      signal,
    });

    return data.data;
  },
};

export const authApi = {
  async demoAccounts(signal?: AbortSignal): Promise<DemoAccount[]> {
    const { data } = await api.get<ApiSingleResponse<DemoAccount[]>>('/auth/demo-accounts', { signal });
    return data.data;
  },
  async login(payload: LoginPayload): Promise<LoginResult> {
    const { data } = await api.post<AuthResponse | ApiSingleResponse<LoginChallenge>>(
      '/auth/login',
      payload,
    );

    if ('mfa_required' in data.data && data.data.mfa_required) {
      // No token is stored until the challenge is exchanged for a valid session.
      return {
        mfa_required: true,
        challenge_token: data.data.challenge_token,
        message: data.data.message,
      };
    }

    const token = data.meta?.token;

    if (!token) {
      throw new ApiClientError(
        { error: { code: 'INVALID_AUTH_RESPONSE', message: 'The login response was invalid.' } },
        502,
      );
    }

    tokenStore.set(token);

    return { user: data.data as User, token };
  },
  async register(payload: RegisterPayload): Promise<{ user: User; token: string }> {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);

    tokenStore.set(data.meta.token);

    return { user: data.data, token: data.meta.token };
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout');
    tokenStore.clear();
  },
  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    // The API intentionally returns the same message for unknown accounts.
    await api.post('/auth/forgot-password', payload);
  },
  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await api.post('/auth/reset-password', payload);
  },
  async resendVerification(): Promise<void> {
    await api.post('/auth/verify-email/resend');
  },
  async verifyEmail(
    id: string | number,
    hash: string,
    query: Record<string, string> = {},
  ): Promise<void> {
    await api.get(`/auth/verify-email/${encodeURIComponent(String(id))}/${encodeURIComponent(hash)}`, {
      params: query,
    });
  },
};

export const mfaApi = {
  async status(signal?: AbortSignal): Promise<MfaStatus> {
    const { data } = await api.get<ApiSingleResponse<MfaStatus>>('/auth/mfa', { signal });
    return data.data;
  },
  async enroll(): Promise<MfaEnrollment> {
    const { data } = await api.post<ApiSingleResponse<MfaEnrollment>>('/auth/mfa/enroll');
    return data.data;
  },
  async confirm(code: string): Promise<MfaConfirmation> {
    const { data } = await api.post<ApiSingleResponse<MfaConfirmation>>('/auth/mfa/confirm', {
      code,
    });
    return data.data;
  },
  async disable(payload: { code?: string; recovery_code?: string }): Promise<void> {
    await api.post('/auth/mfa/disable', payload);
  },
  async recoveryCodes(): Promise<{ recovery_codes: string[] }> {
    const { data } = await api.post<ApiSingleResponse<{ recovery_codes: string[] }>>(
      '/auth/mfa/recovery-codes',
    );
    return data.data;
  },
  async verify(payload: MfaVerifyPayload): Promise<{ user: User; token: string }> {
    const { data } = await api.post<AuthResponse>('/auth/mfa/verify', payload);
    const token = data.meta?.token;

    if (!token) {
      throw new ApiClientError(
        { error: { code: 'INVALID_AUTH_RESPONSE', message: 'The verification response was invalid.' } },
        502,
      );
    }

    tokenStore.set(token);

    return { user: data.data, token };
  },
};

export const catalogueApi = {
  async categories(signal?: AbortSignal): Promise<Category[]> {
    const { data } = await api.get<ApiListResponse<Category>>('/categories', { signal });
    return data.data;
  },
  async listings(
    params: Record<string, string | number> = {},
    signal?: AbortSignal,
  ): Promise<ApiListResponse<Listing>> {
    const { data } = await api.get<ApiListResponse<Listing>>('/listings', { params, signal });
    return data;
  },
  async listing(slug: string, signal?: AbortSignal): Promise<Listing> {
    const { data } = await api.get<ApiSingleResponse<Listing>>(`/listings/${slug}`, { signal });
    return data.data;
  },
  async auctions(
    params: Record<string, string | number> = {},
    signal?: AbortSignal,
  ): Promise<ApiListResponse<Auction>> {
    const { data } = await api.get<ApiListResponse<Auction>>('/auctions', { params, signal });
    return data;
  },
  async auction(id: number | string, signal?: AbortSignal): Promise<Auction> {
    const { data } = await api.get<ApiSingleResponse<Auction>>(`/auctions/${id}`, { signal });
    return data.data;
  },
  async bids(auctionId: number | string, signal?: AbortSignal): Promise<Bid[]> {
    const { data } = await api.get<ApiListResponse<Bid>>(`/auctions/${auctionId}/bids`, {
      signal,
    });
    return data.data;
  },
  async seller(storeSlug: string, signal?: AbortSignal): Promise<SellerProfile> {
    const { data } = await api.get<ApiSingleResponse<SellerProfile>>(`/sellers/${storeSlug}`, {
      signal,
    });
    return data.data;
  },
};

export const biddingApi = {
  async placeBid(
    auctionId: number | string,
    payload: BidPayload,
  ): Promise<{ bid: Bid; auction: Auction }> {
    const { data } = await api.post<
      ApiSingleResponse<{ accepted: boolean; bid: Bid; auction: Auction }>
    >(`/auctions/${auctionId}/bids`, payload);

    return { bid: data.data.bid, auction: data.data.auction };
  },
  async buyNow(auctionId: number | string): Promise<Order> {
    const { data } = await api.post<ApiSingleResponse<Order>>(`/auctions/${auctionId}/buy-now`);
    return data.data;
  },
  async placeProxyBid(
    auctionId: number | string,
    payload: ProxyBidPayload,
  ): Promise<{ bid: Bid | null; auction: Auction }> {
    const { data } = await api.put<
      ApiSingleResponse<{ accepted: boolean; bid: Bid | null; auction: Auction }>
    >(`/auctions/${auctionId}/proxy-bid`, payload);

    return { bid: data.data.bid, auction: data.data.auction };
  },
};

export interface CreateListingPayload {
  category_id: number;
  title: string;
  description: string;
  condition: string;
  starting_price_minor: number;
  reserve_price_minor?: number;
  starts_at: string;
  ends_at: string;
  location_city?: string;
  location_province?: string;
  shipping_available: boolean;
  pickup_available: boolean;
  shipping_cost_minor: number;
  buy_now_price_minor?: number;
  allow_offers?: boolean;
  shipping_service?: string;
  shipping_days?: number;
  returns_accepted?: boolean;
  return_days?: number;
  return_policy?: string;
  images: File[];
  submit_for_review?: boolean;
}

export const sellerApi = {
  async createListing(payload: CreateListingPayload): Promise<Listing> {
    const form = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (key === 'images') {
        (value as File[]).forEach((file) => form.append('images[]', file));
      } else if (value !== undefined && value !== null) {
        form.append(key, String(value));
      }
    });

    const { data } = await api.post<ApiSingleResponse<Listing>>('/listings', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return data.data;
  },
  async submitForReview(listingId: number | string): Promise<void> {
    await api.post(`/listings/${listingId}/submit-for-review`);
  },
  async updateListing(listingId: number | string, payload: UpdateListingPayload): Promise<Listing> {
    const { data } = await api.patch<ApiSingleResponse<Listing>>(
      `/listings/${listingId}`,
      payload,
    );

    return data.data;
  },
  async dashboard(): Promise<SellerDashboard> {
    const { data } = await api.get<ApiSingleResponse<SellerDashboard>>('/seller/dashboard');
    return data.data;
  },
  async analytics(params: AdminQueryParams = {}): Promise<SellerAnalytics> {
    const { data } = await api.get<ApiSingleResponse<SellerAnalytics>>('/seller/analytics', {
      params: compactParams(params),
    });
    return data.data;
  },
  async listings(params: AdminQueryParams = {}): Promise<ApiListResponse<Listing>> {
    const { data } = await api.get<ApiListResponse<Listing>>('/seller/listings', {
      params: compactParams(params),
    });
    return data;
  },
  async orders(params: AdminQueryParams = {}): Promise<ApiListResponse<SellerOrder>> {
    const { data } = await api.get<ApiListResponse<SellerOrder>>('/seller/orders', {
      params: compactParams(params),
    });
    return data;
  },
  async auctions(params: AdminQueryParams = {}): Promise<ApiListResponse<SellerAuction>> {
    const { data } = await api.get<ApiListResponse<SellerAuction>>('/seller/auctions', {
      params: compactParams(params),
    });
    return data;
  },
  async payouts(params: AdminQueryParams = {}): Promise<ApiListResponse<SellerPayout>> {
    const { data } = await api.get<ApiListResponse<SellerPayout>>('/seller/payouts', {
      params: compactParams(params),
    });
    return data;
  },
  async profile(): Promise<SellerProfile> {
    const { data } = await api.get<ApiSingleResponse<SellerProfile>>('/seller/profile');
    return data.data;
  },
  async createProfile(payload: SellerProfilePayload): Promise<SellerProfile> {
    const { data } = await api.post<ApiSingleResponse<SellerProfile>>('/seller/profile', payload);
    return data.data;
  },
  async updateProfile(payload: SellerProfileUpdatePayload): Promise<SellerProfile> {
    const { data } = await api.patch<ApiSingleResponse<SellerProfile>>('/seller/profile', payload);
    return data.data;
  },
  async payoutAccount(): Promise<PayoutAccount> {
    const { data } = await api.get<ApiSingleResponse<PayoutAccount>>('/seller/payout-account');
    return data.data;
  },
  async startPayoutOnboarding(): Promise<{ onboarding_url: string }> {
    const { data } = await api.post<ApiSingleResponse<{ onboarding_url: string }>>(
      '/seller/payout-account/onboarding',
    );
    return data.data;
  },
};

export const ordersApi = {
  async list(): Promise<Order[]> {
    const { data } = await api.get<ApiListResponse<Order>>('/orders');
    return data.data;
  },
  async get(id: number | string): Promise<Order> {
    const { data } = await api.get<ApiSingleResponse<Order>>(`/orders/${id}`);
    return data.data;
  },
  async checkout(
    orderId: number | string,
    idempotencyKey: string,
    options: { payment_method_id?: number | null; coupon_code?: string | null } = {},
  ): Promise<CheckoutResponse> {
    const { data } = await api.post<ApiSingleResponse<Payment>>(
      `/orders/${orderId}/checkout`,
      {
        idempotency_key: idempotencyKey,
        payment_method_id: options.payment_method_id ?? undefined,
        coupon_code: options.coupon_code ?? undefined,
      },
    );

    return {
      payment: data.data,
      checkout_url: String(data.meta.checkout_url ?? ''),
    };
  },
  async shipments(orderId: number | string): Promise<Shipment[]> {
    const { data } = await api.get<ApiListResponse<Shipment>>(`/orders/${orderId}/shipments`);
    return data.data;
  },
  async createShipment(orderId: number | string, payload: ShipmentPayload): Promise<Shipment> {
    const { data } = await api.post<ApiSingleResponse<Shipment>>(
      `/orders/${orderId}/shipments`,
      payload,
    );
    return data.data;
  },
  async updateShipment(shipmentId: number | string, payload: ShipmentPayload): Promise<Shipment> {
    const { data } = await api.patch<ApiSingleResponse<Shipment>>(
      `/shipments/${shipmentId}`,
      payload,
    );
    return data.data;
  },
  async createDispute(orderId: number | string, payload: DisputePayload): Promise<Dispute> {
    const { data } = await api.post<ApiSingleResponse<Dispute>>(
      `/orders/${orderId}/disputes`,
      payload,
    );
    return data.data;
  },
  async dispute(disputeId: number | string): Promise<Dispute> {
    const { data } = await api.get<ApiSingleResponse<Dispute>>(`/disputes/${disputeId}`);
    return data.data;
  },
  async addDisputeMessage(disputeId: number | string, message: string): Promise<Dispute> {
    const { data } = await api.post<ApiSingleResponse<Dispute>>(
      `/disputes/${disputeId}/messages`,
      { message },
    );
    return data.data;
  },
};

export const accountApi = {
  async me(signal?: AbortSignal): Promise<User> {
    const { data } = await api.get<ApiSingleResponse<User>>('/me', { signal });
    return data.data;
  },
  async myBids(perPage = 20): Promise<ApiListResponse<MyBid>> {
    const { data } = await api.get<ApiListResponse<MyBid>>('/me/bids', {
      params: { per_page: perPage },
    });
    return data;
  },
  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const { data } = await api.patch<ApiSingleResponse<User>>('/me', payload);
    return data.data;
  },
  async dashboard(): Promise<BuyerDashboard> {
    const { data } = await api.get<ApiSingleResponse<BuyerDashboard>>('/me/dashboard');
    return data.data;
  },
  async recentlyViewed(perPage = 12): Promise<ApiListResponse<Auction>> {
    const { data } = await api.get<ApiListResponse<Auction>>('/me/recently-viewed', {
      params: { per_page: perPage },
    });
    return data;
  },
  async recordRecentlyViewed(auctionId: number | string): Promise<void> {
    await api.post(`/me/recently-viewed/${auctionId}`);
  },
  async clearRecentlyViewed(): Promise<void> {
    await api.delete('/me/recently-viewed');
  },
};

export const watchlistApi = {
  async list(perPage = 20): Promise<ApiListResponse<Auction>> {
    const { data } = await api.get<ApiListResponse<Auction>>('/me/watchlist', {
      params: { per_page: perPage },
    });
    return data;
  },
  async add(auctionId: number | string): Promise<void> {
    await api.post(`/auctions/${auctionId}/watchlist`);
  },
  async remove(auctionId: number | string): Promise<void> {
    await api.delete(`/auctions/${auctionId}/watchlist`);
  },
};

export const notificationApi = {
  async list(perPage = 20, page = 1, signal?: AbortSignal): Promise<ApiListResponse<Notification>> {
    const { data } = await api.get<ApiListResponse<Notification>>('/notifications', {
      params: { page, per_page: perPage },
      signal,
    });
    return data;
  },
  async markRead(notificationId: number | string): Promise<Notification> {
    const { data } = await api.patch<ApiSingleResponse<Notification>>(
      `/notifications/${notificationId}/read`,
    );
    return data.data;
  },
  async markAllRead(): Promise<void> {
    await api.patch('/notifications/read-all');
  },
  async preferences(): Promise<NotificationPreferences> {
    const { data } = await api.get<ApiSingleResponse<NotificationPreferences>>(
      '/notifications/preferences',
    );
    return data.data;
  },
  async updatePreferences(payload: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    const { data } = await api.put<ApiSingleResponse<NotificationPreferences>>(
      '/notifications/preferences',
      payload,
    );
    return data.data;
  },
};

export const paymentsApi = {
  async refund(paymentId: number | string, payload: RefundPayload): Promise<Refund> {
    const { data } = await api.post<ApiSingleResponse<{ refund: Refund }>>(
      `/payments/${paymentId}/refund`,
      payload,
    );
    return data.data.refund;
  },
};

export interface AdminOverview {
  users: number;
  sellers: number;
  listings: number;
  pending_listings: number;
  live_auctions: number;
  orders: number;
  gmv_minor: number;
  open_disputes: number;
  paid_orders?: number;
  revenue_minor?: number;
  revenue_30d_minor?: number;
  new_users_30d?: number;
  pending_verifications?: number;
  failed_jobs?: number;
  orders_by_month?: { month: string; orders: number; revenue_minor: number }[];
  recent_orders?: {
    id: number;
    tracking_reference: string;
    status: string;
    payment_status: string;
    total_minor: number;
    currency: string;
    created_at: string | null;
    buyer_name: string | null;
    seller_store_name: string | null;
  }[];
}

export interface AuditLogEntry {
  id: number;
  action: string;
  target_type: string;
  target_id: string | null;
  reason: string | null;
  metadata: Record<string, unknown>;
  actor: string | null;
  created_at: string;
}

export interface AdminDispute {
  id: number;
  order_id: number;
  reason_code: string;
  status: string;
  description: string;
  created_at: string;
}

export const adminApi = {
  async overview(): Promise<AdminOverview> {
    const { data } = await api.get<ApiSingleResponse<AdminOverview>>('/admin/overview');
    return data.data;
  },
  async listings(status?: string): Promise<ApiListResponse<Listing>> {
    const { data } = await api.get<ApiListResponse<Listing>>('/admin/listings', {
      params: status ? { status } : {},
    });
    return data;
  },
  async users(params: AdminQueryParams = {}): Promise<ApiListResponse<User>> {
    const { data } = await api.get<ApiListResponse<User>>('/admin/users', {
      params: compactParams(params),
    });
    return data;
  },
  async user(
    userId: number | string,
  ): Promise<User & { counts?: Record<string, number | string | null> }> {
    const { data } = await api.get<ApiSingleResponse<User & { counts?: Record<string, number | string | null> }>>(
      `/admin/users/${userId}`,
    );
    return data.data;
  },
  async updateUserStatus(userId: number | string, payload: UserStatusPayload): Promise<User> {
    const { data } = await api.patch<ApiSingleResponse<User>>(
      `/admin/users/${userId}/status`,
      payload,
    );
    return data.data;
  },
  async orders(params: AdminQueryParams = {}): Promise<ApiListResponse<Order>> {
    const { data } = await api.get<ApiListResponse<Order>>('/admin/orders', {
      params: compactParams(params),
    });
    return data;
  },
  async auctions(params: AdminQueryParams = {}): Promise<ApiListResponse<Auction>> {
    const { data } = await api.get<ApiListResponse<Auction>>('/admin/auctions', {
      params: compactParams(params),
    });
    return data;
  },
  async sellerVerifications(params: AdminQueryParams = {}): Promise<ApiListResponse<AdminVerification>> {
    const { data } = await api.get<ApiListResponse<AdminVerification>>(
      '/admin/seller-verifications',
      { params: compactParams(params) },
    );
    return data;
  },
  async verificationDocuments(sellerId: number | string): Promise<VerificationDocument[]> {
    const { data } = await api.get<ApiListResponse<VerificationDocument>>(
      `/admin/seller-verifications/${sellerId}/documents`,
    );
    return data.data;
  },
  async reviewVerification(
    sellerId: number | string,
    payload: VerificationReviewPayload,
  ): Promise<{ id: number; verification_status: string }> {
    const { data } = await api.post<
      ApiSingleResponse<{ id: number; verification_status: string }>
    >(`/admin/seller-verifications/${sellerId}/review`, payload);
    return data.data;
  },
  async downloadVerificationDocument(documentId: number | string): Promise<Blob> {
    const { data } = await api.get<Blob>(
      `/admin/verification-documents/${documentId}/download`,
      { responseType: 'blob' },
    );
    return data;
  },
  async failedJobs(
    params: AdminQueryParams = {},
    signal?: AbortSignal,
  ): Promise<ApiListResponse<FailedJob>> {
    const { data } = await api.get<ApiListResponse<FailedJob>>('/admin/failed-jobs', {
      params: compactParams(params),
      signal,
    });
    return data;
  },
  async payments(params: AdminQueryParams = {}): Promise<ApiListResponse<AdminPayment>> {
    const { data } = await api.get<ApiListResponse<AdminPayment>>('/admin/payments', {
      params: compactParams(params),
    });
    return data;
  },
  async resolveDispute(
    disputeId: number | string,
    payload: DisputeResolutionPayload,
  ): Promise<{ id: number; status: string; resolution: string }> {
    const { data } = await api.post<
      ApiSingleResponse<{ id: number; status: string; resolution: string }>
    >(`/admin/disputes/${disputeId}/resolution`, payload);
    return data.data;
  },
  async moderate(listingId: number, action: string, reason: string): Promise<Listing> {
    const { data } = await api.post<ApiSingleResponse<Listing>>(
      `/admin/listings/${listingId}/moderate`,
      { action, reason },
    );
    return data.data;
  },
  async auditLogs(
    params: AdminQueryParams = {},
    signal?: AbortSignal,
  ): Promise<ApiListResponse<AuditLogEntry>> {
    const { data } = await api.get<ApiListResponse<AuditLogEntry>>('/admin/audit-logs', {
      params: compactParams(params),
      signal,
    });
    return data;
  },
  async disputes(
    params: AdminQueryParams = {},
    signal?: AbortSignal,
  ): Promise<ApiListResponse<AdminDispute>> {
    const { data } = await api.get<ApiListResponse<AdminDispute>>('/admin/disputes', {
      params: compactParams(params),
      signal,
    });
    return data;
  },
  async createUser(payload: {
    name: string;
    email: string;
    password?: string;
    phone?: string;
    status: string;
    roles: string[];
  }): Promise<User & { temporary_password?: string }> {
    const { data } = await api.post<ApiSingleResponse<User & { temporary_password?: string }>>('/admin/users', payload);
    return data.data;
  },
  async updateUser(
    userId: number | string,
    payload: {
      name?: string;
      email?: string;
      phone?: string | null;
      status?: string;
      email_verified?: boolean;
      roles?: string[];
    },
  ): Promise<User> {
    const { data } = await api.patch<ApiSingleResponse<User>>(`/admin/users/${userId}`, payload);
    return data.data;
  },
  async resetUserPassword(userId: number | string, password?: string): Promise<{ user_id: number; temporary_password: string }> {
    const { data } = await api.post<ApiSingleResponse<{ user_id: number; temporary_password: string }>>(
      `/admin/users/${userId}/reset-password`,
      password ? { password } : {},
    );
    return data.data;
  },
  async roles(): Promise<AdminRole[]> {
    const { data } = await api.get<ApiSingleResponse<AdminRole[]>>('/admin/roles');
    return data.data;
  },
  async updateListing(
    listingId: number | string,
    payload: Record<string, string | number | boolean | null>,
  ): Promise<Listing> {
    const { data } = await api.patch<ApiSingleResponse<Listing>>(`/admin/listings/${listingId}`, payload);
    return data.data;
  },
  async deleteListing(listingId: number | string): Promise<void> {
    await api.delete(`/admin/listings/${listingId}`);
  },
  async categories(): Promise<AdminCategory[]> {
    const { data } = await api.get<ApiSingleResponse<AdminCategory[]>>('/admin/categories');
    return data.data;
  },
  async createCategory(payload: Partial<AdminCategory> & { name: string }): Promise<AdminCategory> {
    const { data } = await api.post<ApiSingleResponse<AdminCategory>>('/admin/categories', payload);
    return data.data;
  },
  async updateCategory(categoryId: number | string, payload: Partial<AdminCategory>): Promise<AdminCategory> {
    const { data } = await api.patch<ApiSingleResponse<AdminCategory>>(`/admin/categories/${categoryId}`, payload);
    return data.data;
  },
  async deleteCategory(categoryId: number | string): Promise<void> {
    await api.delete(`/admin/categories/${categoryId}`);
  },
  async updateOrder(
    orderId: number | string,
    payload: { status?: string; payment_status?: string; shipping_status?: string; reason: string },
  ): Promise<Order> {
    const { data } = await api.patch<ApiSingleResponse<Order>>(`/admin/orders/${orderId}`, payload);
    return data.data;
  },
  async settings(): Promise<AdminSettings> {
    const { data } = await api.get<ApiSingleResponse<AdminSettings>>('/admin/settings');
    return data.data;
  },
  async updateSettings(values: Record<string, string | number | boolean | null>): Promise<AdminSettings> {
    const { data } = await api.put<ApiSingleResponse<AdminSettings>>('/admin/settings', { values });
    return data.data;
  },
  async coupons(): Promise<AdminCoupon[]> {
    const { data } = await api.get<ApiSingleResponse<AdminCoupon[]>>('/admin/coupons');
    return data.data;
  },
  async createCoupon(payload: {
    code: string;
    type: 'percent' | 'fixed';
    value: number;
    min_order_minor?: number;
    max_uses?: number | null;
    starts_at?: string | null;
    ends_at?: string | null;
    is_active?: boolean;
  }): Promise<AdminCoupon> {
    const { data } = await api.post<ApiSingleResponse<AdminCoupon>>('/admin/coupons', payload);
    return data.data;
  },
  async updateCoupon(couponId: number | string, payload: Partial<AdminCoupon>): Promise<AdminCoupon> {
    const { data } = await api.patch<ApiSingleResponse<AdminCoupon>>(`/admin/coupons/${couponId}`, payload);
    return data.data;
  },
  async deleteCoupon(couponId: number | string): Promise<void> {
    await api.delete(`/admin/coupons/${couponId}`);
  },
};

export const paymentMethodsApi = {
  async list(signal?: AbortSignal): Promise<PaymentMethod[]> {
    const { data } = await api.get<ApiSingleResponse<PaymentMethod[]>>('/payment-methods', { signal });
    return data.data;
  },
  async create(payload: PaymentMethodPayload): Promise<PaymentMethod> {
    const { data } = await api.post<ApiSingleResponse<PaymentMethod>>('/payment-methods', payload);
    return data.data;
  },
  async remove(id: number | string): Promise<void> {
    await api.delete(`/payment-methods/${id}`);
  },
  async setDefault(id: number | string): Promise<PaymentMethod> {
    const { data } = await api.post<ApiSingleResponse<PaymentMethod>>(`/payment-methods/${id}/default`);
    return data.data;
  },
};

export const offersApi = {
  async list(params: AdminQueryParams = {}): Promise<ApiListResponse<Offer>> {
    const { data } = await api.get<ApiListResponse<Offer>>('/offers', { params: compactParams(params) });
    return data;
  },
  async create(auctionId: number | string, payload: { amount_minor: number; message?: string }): Promise<Offer> {
    const { data } = await api.post<ApiSingleResponse<Offer>>(`/auctions/${auctionId}/offers`, payload);
    return data.data;
  },
  async respond(
    offerId: number | string,
    payload: { action: 'accept' | 'decline' | 'counter'; counter_amount_minor?: number },
  ): Promise<Offer> {
    const { data } = await api.post<ApiSingleResponse<Offer>>(`/offers/${offerId}/respond`, payload);
    return data.data;
  },
  async acceptCounter(offerId: number | string): Promise<Offer> {
    const { data } = await api.post<ApiSingleResponse<Offer>>(`/offers/${offerId}/accept-counter`);
    return data.data;
  },
  async withdraw(offerId: number | string): Promise<Offer> {
    const { data } = await api.post<ApiSingleResponse<Offer>>(`/offers/${offerId}/withdraw`);
    return data.data;
  },
};

export const messagesApi = {
  async list(signal?: AbortSignal): Promise<ApiListResponse<ConversationSummary>> {
    const { data } = await api.get<ApiListResponse<ConversationSummary>>('/conversations', { signal });
    return data;
  },
  async show(id: number | string, signal?: AbortSignal): Promise<ConversationDetail> {
    const { data } = await api.get<ApiSingleResponse<ConversationDetail>>(`/conversations/${id}`, { signal });
    return data.data;
  },
  async start(listingId: number | string, body: string): Promise<{ conversation_id: number; message_id: number }> {
    const { data } = await api.post<ApiSingleResponse<{ conversation_id: number; message_id: number }>>(
      '/conversations',
      { listing_id: listingId, body },
    );
    return data.data;
  },
  async reply(conversationId: number | string, body: string): Promise<void> {
    await api.post(`/conversations/${conversationId}/messages`, { body });
  },
};

export const savedSearchApi = {
  async list(signal?: AbortSignal): Promise<SavedSearch[]> {
    const { data } = await api.get<ApiSingleResponse<SavedSearch[]>>('/saved-searches', { signal });
    return data.data;
  },
  async create(payload: { name: string; query: Record<string, string>; notify?: boolean }): Promise<SavedSearch> {
    const { data } = await api.post<ApiSingleResponse<SavedSearch>>('/saved-searches', payload);
    return data.data;
  },
  async remove(id: number | string): Promise<void> {
    await api.delete(`/saved-searches/${id}`);
  },
};

export const feedbackApi = {
  async create(orderId: number | string, payload: { rating: number; comment?: string }): Promise<void> {
    await api.post(`/orders/${orderId}/feedback`, payload);
  },
  async forSeller(storeSlug: string, signal?: AbortSignal): Promise<SellerFeedbackSummary> {
    const { data } = await api.get<ApiSingleResponse<SellerFeedbackSummary>>(
      `/sellers/${storeSlug}/feedback`,
      { signal },
    );
    return data.data;
  },
};

export interface ShopProduct {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  currency: string;
  price_minor: number;
  compare_at_minor: number | null;
  image_url: string | null;
  stock: number;
  in_stock: boolean;
  discount_percent: number;
  rating: { count: number; average: number };
}

export interface ShopPurchase {
  reference: string;
  title: string;
  quantity: number;
  total_minor: number;
  currency: string;
}

export interface ShopReview {
  id: number;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  created_at: string | null;
}

export interface CartCheckout {
  reference: string | null;
  total_minor: number;
  currency: string;
  items: { reference: string; title: string; quantity: number; total_minor: number; currency: string }[];
}

export const shopApi = {
  async products(
    params: Record<string, string> = {},
    signal?: AbortSignal,
  ): Promise<{ data: ShopProduct[]; meta: { categories: string[]; count: number } }> {
    const { data } = await api.get('/shop/products', { params, signal });
    return data;
  },
  async product(slug: string, signal?: AbortSignal): Promise<ShopProduct> {
    const { data } = await api.get<ApiSingleResponse<ShopProduct>>(`/shop/products/${slug}`, { signal });
    return data.data;
  },
  async purchase(slug: string, quantity: number): Promise<ShopPurchase> {
    const { data } = await api.post<ApiSingleResponse<ShopPurchase>>(
      `/shop/products/${slug}/purchase`,
      { quantity },
    );
    return data.data;
  },
  async checkout(items: { slug: string; quantity: number }[]): Promise<CartCheckout> {
    const { data } = await api.post<ApiSingleResponse<CartCheckout>>('/shop/checkout', { items });
    return data.data;
  },
  async reviews(
    slug: string,
    signal?: AbortSignal,
  ): Promise<{ data: ShopReview[]; meta: { count: number; average: number } }> {
    const { data } = await api.get(`/shop/products/${slug}/reviews`, { signal });
    return data;
  },
  async addReview(
    slug: string,
    payload: { rating: number; title?: string; body: string },
  ): Promise<void> {
    await api.post(`/shop/products/${slug}/reviews`, payload);
  },
};
