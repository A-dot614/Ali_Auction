import '../models/models.dart';
import '../utils/idempotency.dart';
import 'api_client.dart';

Map<String, dynamic> _dataMap(dynamic response) {
  if (response is Map) {
    final data = response['data'];
    if (data is Map) return Map<String, dynamic>.from(data);
    return Map<String, dynamic>.from(response);
  }
  return <String, dynamic>{};
}

List<dynamic> _dataList(dynamic response) {
  if (response is List) return response;
  if (response is Map) {
    final data = response['data'];
    if (data is List) return data;
    if (data is Map && data['data'] is List) return data['data'] as List<dynamic>;
  }
  return const <dynamic>[];
}

bool _boolValue(dynamic value) {
  if (value is bool) return value;
  if (value is String) return value.toLowerCase() == 'true' || value == '1';
  return false;
}

/// Parses both a normal login envelope and the MFA challenge variant.
Map<String, dynamic> _sessionResponse(dynamic response) {
  final envelope = response is Map<String, dynamic>
      ? response
      : response is Map
          ? Map<String, dynamic>.from(response)
          : <String, dynamic>{};
  final data = _dataMap(envelope);

  if (_boolValue(data['mfa_required']) || data['challenge_token'] is String) {
    return {
      'mfa_required': true,
      'challenge_token': data['challenge_token'] as String? ?? '',
      'mfa_message': data['message'] as String? ?? '',
    };
  }

  return {
    'user': User.fromJson(data),
    'token': (envelope['meta'] as Map?)?['token'] as String? ?? '',
  };
}

String _query(Map<String, String?> values) {
  final parameters = <String, String>{};
  for (final entry in values.entries) {
    if (entry.value != null && entry.value!.isNotEmpty) {
      parameters[entry.key] = entry.value!;
    }
  }
  if (parameters.isEmpty) return '';
  return '?${Uri(queryParameters: parameters).query}';
}

class Endpoints {
  final ApiClient _api;

  Endpoints(this._api);

  // ---------------------------------------------------------------- auth

  /// Returns either `{user, token}` or `{mfa_required: true, challenge_token,
  /// mfa_message}` when the server asks for a second factor.
  Future<Map<String, dynamic>> login(String email, String password) async =>
      _sessionResponse(await _api.post('/auth/login', {
        'email': email,
        'password': password,
        'device_name': 'aliauction-mobile',
      }));

  Future<Map<String, dynamic>> verifyMfa({
    required String challengeToken,
    String? code,
    String? recoveryCode,
  }) async =>
      _sessionResponse(await _api.post('/auth/mfa/verify', {
        'challenge_token': challengeToken,
        if (code != null) 'code': code,
        if (recoveryCode != null) 'recovery_code': recoveryCode,
      }));

  Future<Map<String, dynamic>> register(String name, String email, String password) async {
    final response = await _api.post('/auth/register', {
      'name': name,
      'email': email,
      'password': password,
      'password_confirmation': password,
    }) as Map<String, dynamic>;

    return {
      'user': User.fromJson(_dataMap(response)),
      'token': (response['meta'] as Map?)?['token'] as String? ?? '',
    };
  }

  Future<void> logout() => _api.post('/auth/logout');

  Future<void> forgotPassword(String email) => _api.post('/auth/forgot-password', {
        'email': email,
      });

  Future<void> resetPassword({
    required String token,
    required String email,
    required String password,
    required String passwordConfirmation,
  }) =>
      _api.post('/auth/reset-password', {
        'token': token,
        'email': email,
        'password': password,
        'password_confirmation': passwordConfirmation,
      });

  /// Signed verification link arguments. Native app links are not wired up;
  /// these values can be injected by a route or pasted by the user.
  Future<void> verifyEmail({
    required String id,
    required String hash,
    String? token,
    String? expires,
    String? signature,
  }) {
    final linkHash = hash.isNotEmpty ? hash : token ?? '';
    final query = _query({
      'expires': expires,
      'signature': signature,
      if (hash.isNotEmpty) 'token': token,
    });
    return _api.get(
      '/auth/verify-email/${Uri.encodeComponent(id)}/${Uri.encodeComponent(linkHash)}$query',
    );
  }

  Future<void> resendVerification() => _api.post('/auth/verify-email/resend');

  // ------------------------------------------------------------------ mfa

  Future<MfaStatus> mfaStatus() async =>
      MfaStatus.fromJson(_dataMap(await _api.get('/auth/mfa')));

  Future<MfaEnrollment> enrollMfa() async =>
      MfaEnrollment.fromJson(_dataMap(await _api.post('/auth/mfa/enroll')));

  Future<MfaConfirmation> confirmMfa(String code) async =>
      MfaConfirmation.fromJson(_dataMap(await _api.post('/auth/mfa/confirm', {'code': code})));

  Future<void> disableMfa({String? code, String? recoveryCode}) => _api.post(
        '/auth/mfa/disable',
        {
          if (code != null) 'code': code,
          if (recoveryCode != null) 'recovery_code': recoveryCode,
        },
      );

  Future<List<String>> regenerateMfaRecoveryCodes() async {
    final response = await _api.post('/auth/mfa/recovery-codes');
    if (response is Map && response['data'] is List) {
      return (response['data'] as List).map((code) => code.toString()).toList();
    }
    return MfaConfirmation.fromJson(_dataMap(response)).recoveryCodes;
  }

  // --------------------------------------------------------------- account

  Future<User> me() async => User.fromJson(_dataMap(await _api.get('/me')));

  Future<User> updateProfile(Map<String, dynamic> values) async =>
      User.fromJson(_dataMap(await _api.patch('/me', values)));

  Future<BuyerDashboard> dashboard() async =>
      BuyerDashboard.fromJson(_dataMap(await _api.get('/me/dashboard')));

  Future<List<MyBid>> myBids() => _listRequest(
        '/me/bids${_query(const {'per_page': '50'})}',
        MyBid.fromJson,
      );

  // ----------------------------------------------------------- watchlist

  Future<List<Auction>> watchlist({int perPage = 50}) => _listRequest(
        '/me/watchlist${_query({'per_page': '$perPage'})}',
        Auction.fromJson,
      );

  Future<void> addToWatchlist(int auctionId) =>
      _api.post('/auctions/$auctionId/watchlist');

  Future<void> removeFromWatchlist(int auctionId) =>
      _api.delete('/auctions/$auctionId/watchlist');

  // ------------------------------------------------------ recently viewed

  Future<void> recordRecentlyViewed(int auctionId) =>
      _api.post('/me/recently-viewed/$auctionId');

  Future<List<Auction>> recentlyViewed({int perPage = 20}) => _listRequest(
        '/me/recently-viewed${_query({'per_page': '$perPage'})}',
        Auction.fromJson,
      );

  Future<void> clearRecentlyViewed() => _api.delete('/me/recently-viewed');

  // ---------------------------------------------------------- catalogue

  Future<List<Category>> categories() =>
      _listRequest('/categories', Category.fromJson);

  Future<List<Auction>> auctions({
    String? query,
    String? category,
    String? sort,
    int perPage = 48,
  }) =>
      _listRequest(
        '/auctions${_query({
          'q': query,
          'category': category,
          'sort': sort,
          'per_page': '$perPage',
        })}',
        Auction.fromJson,
      );

  Future<Auction> auction(int id) async =>
      Auction.fromJson(_dataMap(await _api.get('/auctions/$id')));

  Future<List<Bid>> bids(int auctionId) =>
      _listRequest('/auctions/$auctionId/bids', Bid.fromJson);

  Future<void> placeBid(int auctionId, int amountMinor, String currency) async {
    await _api.post('/auctions/$auctionId/bids', {
      'amount_minor': amountMinor,
      'currency': currency,
      'idempotency_key': newIdempotencyKey('bid'),
    });
  }

  Future<void> placeProxyBid(int auctionId, int maximumMinor, String currency) async {
    await _api.put('/auctions/$auctionId/proxy-bid', {
      'maximum_minor': maximumMinor,
      'currency': currency,
      'idempotency_key': newIdempotencyKey('proxy'),
    });
  }

  Future<List<Listing>> listings({
    String? query,
    String? category,
    bool mine = false,
  }) =>
      _listRequest(
        '/listings${_query({
          'q': query,
          'category': category,
          'mine': mine ? '1' : null,
          'per_page': '50',
        })}',
        Listing.fromJson,
      );

  // --------------------------------------------------------- orders etc.

  Future<List<Order>> orders() => _listRequest('/orders', Order.fromJson);

  Future<Order> order(int orderId) async =>
      Order.fromJson(_dataMap(await _api.get('/orders/$orderId')));

  Future<Map<String, dynamic>> checkout(int orderId) async {
    final response = await _api.post('/orders/$orderId/checkout', {
      'idempotency_key': newIdempotencyKey('checkout'),
    }) as Map<String, dynamic>;

    return {
      'checkout_url': (response['meta'] as Map?)?['checkout_url'] as String? ?? '',
    };
  }

  Future<List<Shipment>> shipments(int orderId) =>
      _listRequest('/orders/$orderId/shipments', Shipment.fromJson);

  Future<Shipment> createShipment(
    int orderId, {
    required String carrier,
    String? trackingNumber,
    required String status,
    String? labelPath,
  }) async {
    final response = await _api.post('/orders/$orderId/shipments', {
      'carrier': carrier,
      if (trackingNumber != null) 'tracking_number': trackingNumber,
      'status': status,
      if (labelPath != null) 'label_path': labelPath,
      'idempotency_key': newIdempotencyKey('shipment'),
    });
    return Shipment.fromJson(_dataMap(response));
  }

  Future<Shipment> updateShipment(
    int shipmentId, {
    String? carrier,
    String? trackingNumber,
    String? status,
    String? labelPath,
  }) async {
    final response = await _api.patch('/shipments/$shipmentId', {
      if (carrier != null) 'carrier': carrier,
      if (trackingNumber != null) 'tracking_number': trackingNumber,
      if (status != null) 'status': status,
      if (labelPath != null) 'label_path': labelPath,
    });
    return Shipment.fromJson(_dataMap(response));
  }

  // ------------------------------------------------------------ disputes

  Future<Dispute> createDispute(
    int orderId, {
    required String reasonCode,
    required String description,
  }) async {
    final response = await _api.post('/orders/$orderId/disputes', {
      'reason_code': reasonCode,
      'description': description,
      'idempotency_key': newIdempotencyKey('dispute'),
    });
    return Dispute.fromJson(_dataMap(response));
  }

  Future<Dispute> dispute(int disputeId) async =>
      Dispute.fromJson(_dataMap(await _api.get('/disputes/$disputeId')));

  Future<DisputeMessage> postDisputeMessage(int disputeId, String message) async {
    final response = await _api.post('/disputes/$disputeId/messages', {
      'message': message,
    });
    final data = _dataMap(response);
    final messages = data['messages'] is List ? data['messages'] as List<dynamic> : const [];
    if (messages.isNotEmpty) {
      return DisputeMessage.fromJson(Map<String, dynamic>.from(messages.last as Map));
    }
    return DisputeMessage.fromJson(data);
  }

  // ------------------------------------------------------- notifications

  Future<List<AppNotification>> notifications({int perPage = 20}) => _listRequest(
        '/notifications${_query({'per_page': '$perPage'})}',
        AppNotification.fromJson,
      );

  Future<AppNotification> markNotificationRead(int notificationId) async {
    final response = await _api.patch('/notifications/$notificationId/read');
    return AppNotification.fromJson(_dataMap(response));
  }

  Future<void> markAllNotificationsRead() => _api.patch('/notifications/read-all');

  Future<NotificationPreferences> notificationPreferences() async =>
      NotificationPreferences.fromJson(_dataMap(await _api.get('/notifications/preferences')));

  Future<NotificationPreferences> updateNotificationPreferences(
    NotificationPreferences preferences,
  ) async =>
      NotificationPreferences.fromJson(
        _dataMap(await _api.put('/notifications/preferences', preferences.toJson())),
      );

  // -------------------------------------------------------------- seller

  Future<SellerProfile> sellerProfile() async =>
      SellerProfile.fromJson(_dataMap(await _api.get('/seller/profile')));

  Future<SellerProfile> createSellerProfile({
    required String sellerType,
    required String storeName,
    String? legalName,
    String? description,
  }) async {
    final response = await _api.post('/seller/profile', {
      'seller_type': sellerType,
      'store_name': storeName,
      if (legalName != null) 'legal_name': legalName,
      if (description != null) 'description': description,
    });
    return SellerProfile.fromJson(_dataMap(response));
  }

  Future<SellerProfile> updateSellerProfile(Map<String, dynamic> values) async =>
      SellerProfile.fromJson(_dataMap(await _api.patch('/seller/profile', values)));

  Future<PayoutAccount> sellerPayoutAccount() async =>
      PayoutAccount.fromJson(_dataMap(await _api.get('/seller/payout-account')));

  Future<SellerDashboard> sellerDashboard() async =>
      SellerDashboard.fromJson(_dataMap(await _api.get('/seller/dashboard')));

  Future<SellerAnalytics> sellerAnalytics() async =>
      SellerAnalytics.fromJson(_dataMap(await _api.get('/seller/analytics')));

  Future<List<Order>> sellerOrders() => _listRequest('/seller/orders', Order.fromJson);

  Future<List<Auction>> sellerAuctions({String? status}) =>
      _listRequest('/seller/auctions${_query({'status': status})}', Auction.fromJson);

  Future<List<Payout>> sellerPayouts() =>
      _listRequest('/seller/payouts', Payout.fromJson);

  Future<List<T>> _listRequest<T>(
    String path,
    T Function(Map<String, dynamic>) fromJson,
  ) async {
    final response = await _api.get(path);
    return _dataList(response)
        .whereType<Map>()
        .map((item) => fromJson(Map<String, dynamic>.from(item)))
        .toList();
  }
}
