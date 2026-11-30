// Value objects for the JSON returned by /api/v1.
//
// Parsing is deliberately tolerant: metrics may be returned at the top level
// or nested under a `counts`/`metrics` key, and monetary values are always
// integer minor units supplied by the server.

int _int(dynamic value, [int fallback = 0]) {
  if (value is int) return value;
  if (value is num) return value.round();
  return int.tryParse(value?.toString() ?? '') ?? fallback;
}

double _double(dynamic value, [double fallback = 0]) {
  if (value is num) return value.toDouble();
  return double.tryParse(value?.toString() ?? '') ?? fallback;
}

bool _bool(dynamic value, [bool fallback = false]) {
  if (value is bool) return value;
  if (value is String) return value.toLowerCase() == 'true' || value == '1';
  return fallback;
}

String? _string(dynamic value) => value?.toString();

Map<String, dynamic> _map(dynamic value) =>
    value is Map ? Map<String, dynamic>.from(value) : <String, dynamic>{};

List<dynamic> _list(dynamic value) => value is List ? value : const <dynamic>[];

/// Merge nested metric maps so screens can read either flattened or nested
/// dashboard payloads without inventing values.
Map<String, dynamic> _flatten(Map<String, dynamic> source) {
  final merged = <String, dynamic>{...source};
  for (final key in const ['data', 'counts', 'metrics', 'summary']) {
    final nested = source[key];
    if (nested is Map) {
      merged.addAll(Map<String, dynamic>.from(nested));
    }
  }
  return merged;
}

int _metric(Map<String, dynamic> values, List<String> keys) {
  for (final key in keys) {
    final value = values[key];
    if (value != null) return _int(value);
  }
  return 0;
}

class User {
  final int id;
  final String name;
  final String email;
  final String status;
  final String? emailVerifiedAt;
  final List<String> roles;
  final String? phone;
  final String? provinceCode;
  final String? displayName;
  final String? bio;

  const User({
    required this.id,
    required this.name,
    required this.email,
    required this.status,
    this.emailVerifiedAt,
    this.roles = const [],
    this.phone,
    this.provinceCode,
    this.displayName,
    this.bio,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    final profile = _map(json['profile']);

    return User(
      id: _int(json['id']),
      name: json['name'] as String? ?? '',
      email: json['email'] as String? ?? '',
      status: json['status'] as String? ?? 'active',
      emailVerifiedAt: json['email_verified_at'] as String?,
      roles: _list(json['roles']).map((role) => role.toString()).toList(),
      phone: _string(json['phone']),
      provinceCode: _string(json['province_code'] ?? profile['province_code']),
      displayName: _string(profile['display_name']),
      bio: _string(profile['bio']),
    );
  }

  bool get canAccessSellerArea => roles.any(
        (role) => const {'seller', 'admin', 'super_admin'}.contains(role.toLowerCase()),
      );
}

class Category {
  final int id;
  final String name;
  final String slug;
  final String? description;
  final String? icon;
  final int? parentId;
  final List<Category> children;

  const Category({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    this.icon,
    this.parentId,
    this.children = const [],
  });

  factory Category.fromJson(Map<String, dynamic> json) => Category(
        id: _int(json['id']),
        name: json['name'] as String? ?? '',
        slug: json['slug'] as String? ?? '',
        description: _string(json['description']),
        icon: _string(json['icon']),
        parentId: json['parent_id'] == null ? null : _int(json['parent_id']),
        children: _list(json['children'])
            .whereType<Map>()
            .map((child) => Category.fromJson(Map<String, dynamic>.from(child)))
            .toList(),
      );
}

class Listing {
  final int id;
  final String title;
  final String slug;
  final String description;
  final String status;
  final String currency;
  final String? categoryName;
  final String? primaryImageUrl;
  final String? condition;
  final String? locationCity;
  final String? locationProvince;
  final bool shippingAvailable;
  final bool pickupAvailable;
  final int shippingCostMinor;
  final String? sellerStoreName;
  final String? sellerVerificationStatus;

  const Listing({
    required this.id,
    required this.title,
    required this.slug,
    required this.description,
    required this.status,
    required this.currency,
    this.categoryName,
    this.primaryImageUrl,
    this.condition,
    this.locationCity,
    this.locationProvince,
    this.shippingAvailable = false,
    this.pickupAvailable = false,
    this.shippingCostMinor = 0,
    this.sellerStoreName,
    this.sellerVerificationStatus,
  });

  factory Listing.fromJson(Map<String, dynamic> json) {
    final images = _list(json['images']);
    final category = _map(json['category']);
    final seller = _map(json['seller']);

    return Listing(
      id: _int(json['id']),
      title: json['title'] as String? ?? '',
      slug: json['slug'] as String? ?? '',
      description: json['description'] as String? ?? '',
      status: json['status'] as String? ?? 'draft',
      currency: json['currency'] as String? ?? 'CAD',
      categoryName: _string(category['name']),
      primaryImageUrl: images.isNotEmpty ? _string(_map(images.first)['url']) : null,
      condition: _string(json['condition']),
      locationCity: _string(json['location_city']),
      locationProvince: _string(json['location_province']),
      shippingAvailable: _bool(json['shipping_available']),
      pickupAvailable: _bool(json['pickup_available']),
      shippingCostMinor: _int(json['shipping_cost_minor']),
      sellerStoreName: _string(seller['store_name']),
      sellerVerificationStatus: _string(seller['verification_status']),
    );
  }
}

class Auction {
  final int id;
  final String status;
  final String currency;
  final int currentPriceMinor;
  final int minimumNextBidMinor;
  final String startsAt;
  final String endsAt;
  final String serverTime;
  final bool isOpen;
  final int? bidCount;
  final Listing? listing;
  final bool hasReserve;
  final bool reserveMet;

  const Auction({
    required this.id,
    required this.status,
    required this.currency,
    required this.currentPriceMinor,
    required this.minimumNextBidMinor,
    required this.startsAt,
    required this.endsAt,
    required this.serverTime,
    required this.isOpen,
    this.bidCount,
    this.listing,
    this.hasReserve = false,
    this.reserveMet = true,
  });

  factory Auction.fromJson(Map<String, dynamic> json) => Auction(
        id: _int(json['id']),
        status: json['status'] as String? ?? 'unknown',
        currency: json['currency'] as String? ?? 'CAD',
        currentPriceMinor: _int(json['current_price_minor']),
        minimumNextBidMinor: _int(json['minimum_next_bid_minor']),
        startsAt: json['starts_at'] as String? ?? '',
        endsAt: json['ends_at'] as String? ?? '',
        serverTime: json['server_time'] as String? ?? DateTime.now().toIso8601String(),
        isOpen: _bool(json['is_open']),
        bidCount: json['bid_count'] == null ? null : _int(json['bid_count']),
        listing: json['listing'] is Map
            ? Listing.fromJson(Map<String, dynamic>.from(json['listing'] as Map))
            : null,
        hasReserve: _bool(json['has_reserve']),
        reserveMet: json['reserve_met'] == null ? true : _bool(json['reserve_met'], true),
      );
}

class Bid {
  final int id;
  final int amountMinor;
  final String currency;
  final String bidderName;
  final String createdAt;

  const Bid({
    required this.id,
    required this.amountMinor,
    required this.currency,
    required this.bidderName,
    required this.createdAt,
  });

  factory Bid.fromJson(Map<String, dynamic> json) {
    final bidder = _map(json['bidder']);

    return Bid(
      id: _int(json['id']),
      amountMinor: _int(json['amount_minor']),
      currency: json['currency'] as String? ?? 'CAD',
      bidderName: _string(bidder['display_name']) ?? 'Bidder',
      createdAt: json['created_at'] as String? ?? '',
    );
  }
}

class MyBid {
  final int id;
  final int amountMinor;
  final String currency;
  final String bidType;
  final String acceptedAt;
  final int auctionId;
  final String auctionStatus;
  final String? listingTitle;
  final String? listingSlug;
  final bool isLeading;

  const MyBid({
    required this.id,
    required this.amountMinor,
    required this.currency,
    required this.bidType,
    required this.acceptedAt,
    required this.auctionId,
    required this.auctionStatus,
    this.listingTitle,
    this.listingSlug,
    this.isLeading = false,
  });

  factory MyBid.fromJson(Map<String, dynamic> json) => MyBid(
        id: _int(json['id']),
        amountMinor: _int(json['amount_minor']),
        currency: json['currency'] as String? ?? 'CAD',
        bidType: json['bid_type'] as String? ?? 'manual',
        acceptedAt: json['accepted_at'] as String? ?? '',
        auctionId: _int(json['auction_id']),
        auctionStatus: json['auction_status'] as String? ?? 'unknown',
        listingTitle: _string(json['listing_title']),
        listingSlug: _string(json['listing_slug']),
        isLeading: _bool(json['is_leading']),
      );
}

class Order {
  final int id;
  final String trackingReference;
  final String status;
  final String paymentStatus;
  final int totalMinor;
  final String currency;
  final String createdAt;
  final String? shippingStatus;

  const Order({
    required this.id,
    required this.trackingReference,
    required this.status,
    required this.paymentStatus,
    required this.totalMinor,
    required this.currency,
    required this.createdAt,
    this.shippingStatus,
  });

  factory Order.fromJson(Map<String, dynamic> json) => Order(
        id: _int(json['id']),
        trackingReference: json['tracking_reference'] as String? ?? '',
        status: json['status'] as String? ?? 'unknown',
        paymentStatus: json['payment_status'] as String? ?? 'pending',
        totalMinor: _int(json['total_minor']),
        currency: json['currency'] as String? ?? 'CAD',
        createdAt: json['created_at'] as String? ?? '',
        shippingStatus: _string(json['shipping_status']),
      );
}

class AppNotification {
  final int id;
  final String type;
  final String title;
  final String body;
  final Map<String, dynamic> data;
  final String? readAt;
  final String? createdAt;

  const AppNotification({
    required this.id,
    required this.type,
    required this.title,
    required this.body,
    this.data = const {},
    this.readAt,
    this.createdAt,
  });

  factory AppNotification.fromJson(Map<String, dynamic> json) => AppNotification(
        id: _int(json['id']),
        type: json['type'] as String? ?? '',
        title: json['title'] as String? ?? 'Notification',
        body: json['body'] as String? ?? '',
        data: _map(json['data']),
        readAt: _string(json['read_at']),
        createdAt: _string(json['created_at']),
      );

  bool get isRead => readAt != null;
}

class NotificationTopicPreference {
  final String key;
  final bool inApp;
  final bool email;

  const NotificationTopicPreference({
    required this.key,
    required this.inApp,
    required this.email,
  });

  NotificationTopicPreference copyWith({bool? inApp, bool? email}) =>
      NotificationTopicPreference(
        key: key,
        inApp: inApp ?? this.inApp,
        email: email ?? this.email,
      );

  Map<String, dynamic> toJson() => {'in_app': inApp, 'email': email};
}

class NotificationPreferences {
  static const topicKeys = <String>[
    'outbid',
    'auction_result',
    'extension',
    'payment',
    'shipping',
    'dispute',
    'marketing',
  ];

  final bool emailEnabled;
  final bool inAppEnabled;
  final Map<String, NotificationTopicPreference> topics;

  const NotificationPreferences({
    required this.emailEnabled,
    required this.inAppEnabled,
    required this.topics,
  });

  factory NotificationPreferences.fromJson(Map<String, dynamic> json) {
    final rawTopics = _map(json['topics']);
    final topics = <String, NotificationTopicPreference>{};

    for (final key in topicKeys) {
      final raw = rawTopics[key];
      if (raw is Map) {
        final topic = Map<String, dynamic>.from(raw);
        topics[key] = NotificationTopicPreference(
          key: key,
          inApp: _bool(topic['in_app'] ?? topic['in_app_enabled'], true),
          email: _bool(topic['email'] ?? topic['email_enabled']),
        );
      } else {
        topics[key] = NotificationTopicPreference(
          key: key,
          inApp: _bool(json['${key}_in_app'] ?? json['in_app_enabled'], true),
          email: _bool(json['${key}_email']),
        );
      }
    }

    return NotificationPreferences(
      emailEnabled: _bool(json['email_enabled'] ?? json['email_notifications'], true),
      inAppEnabled: _bool(json['in_app_enabled'], true),
      topics: topics,
    );
  }

  factory NotificationPreferences.defaults() => NotificationPreferences(
        emailEnabled: true,
        inAppEnabled: true,
        topics: {
          for (final key in topicKeys)
            key: NotificationTopicPreference(key: key, inApp: true, email: false),
        },
      );

  NotificationPreferences copyWith({
    bool? emailEnabled,
    bool? inAppEnabled,
    Map<String, NotificationTopicPreference>? topics,
  }) =>
      NotificationPreferences(
        emailEnabled: emailEnabled ?? this.emailEnabled,
        inAppEnabled: inAppEnabled ?? this.inAppEnabled,
        topics: topics ?? this.topics,
      );

  Map<String, dynamic> toJson() => {
        'email_enabled': emailEnabled,
        'in_app_enabled': inAppEnabled,
        'topics': {
          for (final entry in topics.entries) entry.key: entry.value.toJson(),
        },
      };
}

class Shipment {
  final int id;
  final int orderId;
  final String carrier;
  final String? trackingNumber;
  final String status;
  final String? shippedAt;
  final String? deliveredAt;
  final String? createdAt;

  const Shipment({
    required this.id,
    required this.orderId,
    required this.carrier,
    this.trackingNumber,
    required this.status,
    this.shippedAt,
    this.deliveredAt,
    this.createdAt,
  });

  factory Shipment.fromJson(Map<String, dynamic> json) => Shipment(
        id: _int(json['id']),
        orderId: _int(json['order_id']),
        carrier: json['carrier'] as String? ?? 'Unknown carrier',
        trackingNumber: _string(json['tracking_number']),
        status: json['status'] as String? ?? 'pending',
        shippedAt: _string(json['shipped_at']),
        deliveredAt: _string(json['delivered_at']),
        createdAt: _string(json['created_at']),
      );
}

class SellerProfile {
  final int id;
  final String storeName;
  final String storeSlug;
  final String sellerType;
  final String description;
  final String verificationStatus;
  final String status;
  final String? displayName;
  final String? legalName;
  final String? locationCity;
  final String? locationProvince;

  const SellerProfile({
    required this.id,
    required this.storeName,
    required this.storeSlug,
    required this.sellerType,
    required this.description,
    required this.verificationStatus,
    required this.status,
    this.displayName,
    this.legalName,
    this.locationCity,
    this.locationProvince,
  });

  factory SellerProfile.fromJson(Map<String, dynamic> json) => SellerProfile(
        id: _int(json['id']),
        storeName: json['store_name'] as String? ?? '',
        storeSlug: json['store_slug'] as String? ?? '',
        sellerType: json['seller_type'] as String? ?? 'individual',
        description: json['description'] as String? ?? '',
        verificationStatus: json['verification_status'] as String? ?? 'not_submitted',
        status: json['status'] as String? ?? 'active',
        displayName: _string(json['display_name']),
        legalName: _string(json['legal_name']),
        locationCity: _string(json['location_city']),
        locationProvince: _string(json['location_province']),
      );
}

class PayoutAccount {
  final String provider;
  final String onboardingStatus;
  final bool chargesEnabled;
  final bool payoutsEnabled;
  final bool configured;
  final bool payoutReleaseApproved;
  final String? onboardingCompletedAt;

  const PayoutAccount({
    required this.provider,
    required this.onboardingStatus,
    required this.chargesEnabled,
    required this.payoutsEnabled,
    required this.configured,
    required this.payoutReleaseApproved,
    this.onboardingCompletedAt,
  });

  factory PayoutAccount.fromJson(Map<String, dynamic> json) => PayoutAccount(
        provider: json['provider'] as String? ?? 'unknown',
        onboardingStatus: json['onboarding_status'] as String? ?? 'not_started',
        chargesEnabled: _bool(json['charges_enabled']),
        payoutsEnabled: _bool(json['payouts_enabled']),
        configured: _bool(json['configured']),
        payoutReleaseApproved: _bool(json['payout_release_approved']),
        onboardingCompletedAt: _string(json['onboarding_completed_at']),
      );
}

class Payout {
  final int id;
  final int amountMinor;
  final String currency;
  final String status;
  final String? createdAt;

  const Payout({
    required this.id,
    required this.amountMinor,
    required this.currency,
    required this.status,
    this.createdAt,
  });

  factory Payout.fromJson(Map<String, dynamic> json) => Payout(
        id: _int(json['id']),
        amountMinor: _int(json['amount_minor'] ?? json['gross_minor']),
        currency: json['currency'] as String? ?? 'CAD',
        status: json['status'] as String? ?? 'pending_approval',
        createdAt: _string(json['created_at']),
      );
}

class DisputeMessage {
  final int id;
  final int userId;
  final String body;
  final String createdAt;

  const DisputeMessage({
    required this.id,
    required this.userId,
    required this.body,
    required this.createdAt,
  });

  factory DisputeMessage.fromJson(Map<String, dynamic> json) => DisputeMessage(
        id: _int(json['id']),
        userId: _int(json['user_id']),
        body: json['body'] as String? ?? json['message'] as String? ?? '',
        createdAt: json['created_at'] as String? ?? '',
      );
}

class Dispute {
  final int id;
  final int orderId;
  final String reasonCode;
  final String description;
  final String status;
  final String? resolution;
  final String createdAt;
  final List<DisputeMessage> messages;

  const Dispute({
    required this.id,
    required this.orderId,
    required this.reasonCode,
    required this.description,
    required this.status,
    required this.createdAt,
    this.resolution,
    this.messages = const [],
  });

  factory Dispute.fromJson(Map<String, dynamic> json) => Dispute(
        id: _int(json['id']),
        orderId: _int(json['order_id']),
        reasonCode: json['reason_code'] as String? ?? 'other',
        description: json['description'] as String? ?? '',
        status: json['status'] as String? ?? 'open',
        resolution: _string(json['resolution']),
        createdAt: json['created_at'] as String? ?? '',
        messages: _list(json['messages'])
            .whereType<Map>()
            .map((message) => DisputeMessage.fromJson(Map<String, dynamic>.from(message)))
            .toList(),
      );
}

class BuyerDashboard {
  final int activeBids;
  final int leadingBids;
  final int wonAuctions;
  final int orders;
  final int awaitingPayment;
  final int unreadNotifications;
  final int watchlistCount;

  const BuyerDashboard({
    required this.activeBids,
    required this.leadingBids,
    required this.wonAuctions,
    required this.orders,
    required this.awaitingPayment,
    required this.unreadNotifications,
    required this.watchlistCount,
  });

  factory BuyerDashboard.fromJson(Map<String, dynamic> json) {
    final values = _flatten(json);

    return BuyerDashboard(
      activeBids: _metric(values, const ['active_bids', 'bids_active']),
      leadingBids: _metric(values, const ['leading_bids', 'bids_leading']),
      wonAuctions: _metric(values, const ['won_auctions', 'auctions_won']),
      orders: _metric(values, const ['orders_total', 'orders', 'total_orders']),
      awaitingPayment: _metric(values, const [
        'orders_awaiting_payment',
        'awaiting_payment',
        'pending_payment_orders',
      ]),
      unreadNotifications: _metric(values, const [
        'unread_notifications',
        'notifications_unread',
      ]),
      watchlistCount: _metric(values, const ['watchlist_count', 'watchlist']),
    );
  }
}

class SellerDashboard {
  final int listings;
  final int publishedListings;
  final int pendingListings;
  final int activeAuctions;
  final int endedAuctions;
  final int soldAuctions;
  final int bidsReceived;
  final int uniqueBidders;
  final int orders;
  final int gmvMinor;
  final int pendingPayoutMinor;

  const SellerDashboard({
    required this.listings,
    required this.publishedListings,
    required this.pendingListings,
    required this.activeAuctions,
    required this.endedAuctions,
    required this.soldAuctions,
    required this.bidsReceived,
    required this.uniqueBidders,
    required this.orders,
    required this.gmvMinor,
    required this.pendingPayoutMinor,
  });

  factory SellerDashboard.fromJson(Map<String, dynamic> json) {
    final values = _flatten(json);

    return SellerDashboard(
      listings: _metric(values, const ['listings_total', 'listings', 'total_listings', 'listings_count']),
      publishedListings: _metric(values, const ['published_listings', 'listings_published']),
      pendingListings: _metric(values, const [
        'pending_listings',
        'listings_pending',
        'listings_pending_review',
      ]),
      activeAuctions: _metric(values, const ['active_auctions', 'auctions_active']),
      endedAuctions: _metric(values, const ['ended_auctions', 'auctions_ended']),
      soldAuctions: _metric(values, const ['sold_auctions', 'auctions_sold']),
      bidsReceived: _metric(values, const ['bids_received', 'total_bids']),
      uniqueBidders: _metric(values, const ['unique_bidders']),
      orders: _metric(values, const ['orders_total', 'orders', 'total_orders']),
      gmvMinor: _metric(values, const ['gmv_minor', 'gmv', 'gmv_cents']),
      pendingPayoutMinor: _metric(values, const [
        'pending_payout_minor',
        'pending_payouts_minor',
        'pending_payout_amount_minor',
      ]),
    );
  }
}

class MonthlySale {
  final String month;
  final int orders;
  final int totalMinor;

  const MonthlySale({
    required this.month,
    required this.orders,
    required this.totalMinor,
  });

  factory MonthlySale.fromJson(Map<String, dynamic> json) => MonthlySale(
        month: json['month'] as String? ?? '',
        orders: _int(json['orders'] ?? json['order_count']),
        totalMinor: _int(json['total_minor'] ?? json['gmv_minor']),
      );
}

class TopListing {
  final int listingId;
  final String title;
  final int bidCount;
  final int hammerPriceMinor;

  const TopListing({
    required this.listingId,
    required this.title,
    required this.bidCount,
    required this.hammerPriceMinor,
  });

  factory TopListing.fromJson(Map<String, dynamic> json) => TopListing(
        listingId: _int(json['listing_id'] ?? json['id']),
        title: json['title'] as String? ?? 'Listing #${_int(json['listing_id'] ?? json['id'])}',
        bidCount: _int(json['bid_count']),
        hammerPriceMinor: _int(json['hammer_price_minor'] ?? json['total_minor']),
      );
}

/// MFA state from GET /auth/mfa. Status only: the client never decides
/// whether MFA is required, the server does.
class MfaStatus {
  const MfaStatus({
    required this.enabled,
    required this.enrolled,
    required this.required,
    this.confirmedAt,
  });

  final bool enabled;
  final bool enrolled;
  final bool required;
  final String? confirmedAt;

  factory MfaStatus.fromJson(Map<String, dynamic> json) => MfaStatus(
        enabled: _bool(json['enabled']),
        enrolled: _bool(json['enrolled']),
        required: _bool(json['required']),
        confirmedAt: _string(json['confirmed_at']),
      );
}

/// Sensitive enrollment material. Display it to the user only; never log it.
class MfaEnrollment {
  const MfaEnrollment({required this.secret, required this.provisioningUri});

  final String secret;
  final String provisioningUri;

  factory MfaEnrollment.fromJson(Map<String, dynamic> json) => MfaEnrollment(
        secret: json['secret'] as String? ?? '',
        provisioningUri: json['provisioning_uri'] as String? ?? '',
      );
}

class MfaConfirmation {
  const MfaConfirmation({
    required this.enabled,
    required this.recoveryCodes,
  });

  final bool enabled;
  final List<String> recoveryCodes;

  factory MfaConfirmation.fromJson(Map<String, dynamic> json) => MfaConfirmation(
        enabled: _bool(json['enabled']),
        recoveryCodes: _list(json['recovery_codes'])
            .map((code) => code.toString())
            .toList(),
      );
}

/// A login response that stopped at the MFA challenge instead of a token.
class MfaChallenge {
  const MfaChallenge({required this.challengeToken, this.message = ''});

  final String challengeToken;
  final String message;

  bool get isValid => challengeToken.isNotEmpty;

  factory MfaChallenge.fromJson(Map<String, dynamic> json) => MfaChallenge(
        challengeToken: json['challenge_token'] as String? ?? '',
        message: json['message'] as String? ?? '',
      );
}

class SellerAnalytics {
  final SellerDashboard dashboard;
  final double sellThroughRate;
  final List<MonthlySale> salesByMonth;
  final List<TopListing> topListings;

  const SellerAnalytics({
    required this.dashboard,
    required this.sellThroughRate,
    required this.salesByMonth,
    required this.topListings,
  });

  factory SellerAnalytics.fromJson(Map<String, dynamic> json) {
    final values = _flatten(json);
    final rawRate = values['sell_through_rate'];

    return SellerAnalytics(
      dashboard: SellerDashboard.fromJson(json),
      sellThroughRate: _double(rawRate),
      salesByMonth: _list(values['sales_by_month'])
          .whereType<Map>()
          .map((row) => MonthlySale.fromJson(Map<String, dynamic>.from(row)))
          .toList(),
      topListings: _list(values['top_listings'])
          .whereType<Map>()
          .map((row) => TopListing.fromJson(Map<String, dynamic>.from(row)))
          .toList(),
    );
  }
}
