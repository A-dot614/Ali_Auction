import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

import 'package:aliauction_mobile/core/api/api_client.dart';
import 'package:aliauction_mobile/core/api/api_exception.dart';
import 'package:aliauction_mobile/core/api/endpoints.dart';
import 'package:aliauction_mobile/core/models/models.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';

class CapturedRequest {
  const CapturedRequest(this.method, this.url, this.body, this.headers);

  final String method;
  final String url;
  final String body;
  final Map<String, String> headers;
}

http.Response jsonResponse(int status, Object body) => http.Response(
      jsonEncode(body),
      status,
      headers: const {'content-type': 'application/json'},
    );

/// An [http.Client] that never touches the network.
///
/// `http.Client` is an interface class in http 1.6.0, so we implement it and
/// route every member through [noSuchMethod]; [send] is the only member the
/// ApiClient actually uses.
class FakeHttp implements http.Client {
  FakeHttp(this.handler);

  final Future<http.Response> Function(http.BaseRequest request, String body) handler;
  final List<CapturedRequest> requests = [];

  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) async {
    final body = request is http.Request ? request.body : '';
    requests.add(CapturedRequest(
      request.method,
      request.url.toString(),
      body,
      Map<String, String>.from(request.headers),
    ));
    final response = await handler(request, body);

    return http.StreamedResponse(
      Stream<List<int>>.fromIterable([utf8.encode(response.body)]),
      response.statusCode,
      headers: response.headers,
    );
  }

  @override
  dynamic noSuchMethod(Invocation invocation) =>
      throw UnimplementedError('FakeHttp.${invocation.memberName} is not available');

  CapturedRequest get last => requests.last;
}

ApiClient apiClientWith(Future<http.Response> Function(http.BaseRequest, String) handler,
        {FakeHttp? captured}) =>
    ApiClient(
      baseUrl: 'https://api.example.test/api/v1',
      tokenStore: InMemoryTokenStore(),
      httpClient: captured ?? FakeHttp(handler),
    );

/// Endpoints double for widget tests: every method used by a screen returns
/// canned data and records the call.
class MockEndpoints extends Endpoints {
  MockEndpoints()
      : super(
          ApiClient(
            baseUrl: 'https://api.example.test/api/v1',
            tokenStore: InMemoryTokenStore(),
            // A stub client keeps the suite free of real HttpClients; every
            // method used by a screen is overridden below.
            httpClient: FakeHttp((_, __) async =>
                jsonResponse(500, {'error': {'code': 'UNEXPECTED', 'message': 'Not mocked.'}})),
          ),
        );

  final List<String> calls = [];

  List<Auction> watchlistResult = [];
  List<Auction> recentlyViewedResult = [];
  BuyerDashboard dashboardResult = const BuyerDashboard(
    activeBids: 2,
    leadingBids: 1,
    wonAuctions: 0,
    orders: 3,
    awaitingPayment: 1,
    unreadNotifications: 4,
    watchlistCount: 5,
  );
  List<AppNotification> notificationsResult = [];
  NotificationPreferences preferencesResult = NotificationPreferences.defaults();
  SellerProfile? sellerProfileResult;
  PayoutAccount payoutResult = const PayoutAccount(
    provider: 'stripe',
    onboardingStatus: 'not_started',
    chargesEnabled: false,
    payoutsEnabled: false,
    configured: false,
    payoutReleaseApproved: false,
  );
  SellerDashboard sellerDashboardResult = const SellerDashboard(
    listings: 4,
    publishedListings: 2,
    pendingListings: 1,
    activeAuctions: 1,
    endedAuctions: 0,
    soldAuctions: 0,
    bidsReceived: 7,
    uniqueBidders: 3,
    orders: 2,
    gmvMinor: 125000,
    pendingPayoutMinor: 25000,
  );
  SellerAnalytics sellerAnalyticsResult = SellerAnalytics(
    dashboard: const SellerDashboard(
      listings: 4,
      publishedListings: 2,
      pendingListings: 1,
      activeAuctions: 1,
      endedAuctions: 0,
      soldAuctions: 0,
      bidsReceived: 7,
      uniqueBidders: 3,
      orders: 2,
      gmvMinor: 125000,
      pendingPayoutMinor: 25000,
    ),
    sellThroughRate: 0.5,
    salesByMonth: const [MonthlySale(month: '2026-11', orders: 2, totalMinor: 125000)],
    topListings: const [TopListing(listingId: 1, title: 'Vase', bidCount: 7, hammerPriceMinor: 10000)],
  );
  List<Listing> sellerListingsResult = [];
  List<Order> sellerOrdersResult = [];
  List<Auction> sellerAuctionsResult = [];
  List<Payout> sellerPayoutsResult = [];
  List<Shipment> shipmentsResult = [];
  List<Category> categoriesResult = const [
    Category(id: 1, name: 'Art', slug: 'art'),
  ];
  List<Auction> auctionsResult = [];
  bool authFails = false;
  User meResult = testUser;
  Map<String, dynamic>? loginResult;
  Map<String, dynamic>? verifyMfaResult;
  Object? watchlistError;
  Object? notificationsError;
  Object? dashboardError;
  Object? sellerProfileError;

  static const testListing = Listing(
    id: 5,
    title: 'Vintage camera',
    slug: 'vintage-camera',
    description: 'A vintage camera in good condition.',
    status: 'published',
    currency: 'CAD',
  );

  static const testAuction = Auction(
    id: 11,
    status: 'active',
    currency: 'CAD',
    currentPriceMinor: 12345,
    minimumNextBidMinor: 12500,
    startsAt: '2026-11-22T10:00:00Z',
    endsAt: '2026-11-23T10:00:00Z',
    serverTime: '2026-11-22T12:00:00Z',
    isOpen: true,
    bidCount: 3,
    listing: testListing,
  );

  @override
  Future<List<Auction>> watchlist({int perPage = 50}) async {
    calls.add('watchlist');
    if (watchlistError != null) throw watchlistError!;
    return watchlistResult;
  }

  @override
  Future<void> addToWatchlist(int auctionId) async {
    calls.add('addToWatchlist:$auctionId');
  }

  @override
  Future<void> removeFromWatchlist(int auctionId) async {
    calls.add('removeFromWatchlist:$auctionId');
  }

  @override
  Future<void> recordRecentlyViewed(int auctionId) async {
    calls.add('recordRecentlyViewed:$auctionId');
  }

  @override
  Future<List<Auction>> recentlyViewed({int perPage = 20}) async {
    calls.add('recentlyViewed');
    return recentlyViewedResult;
  }

  @override
  Future<void> clearRecentlyViewed() async {
    calls.add('clearRecentlyViewed');
  }

  @override
  Future<BuyerDashboard> dashboard() async {
    calls.add('dashboard');
    if (dashboardError != null) throw dashboardError!;
    return dashboardResult;
  }

  @override
  Future<List<AppNotification>> notifications({int perPage = 20}) async {
    calls.add('notifications');
    if (notificationsError != null) throw notificationsError!;
    return notificationsResult;
  }

  @override
  Future<AppNotification> markNotificationRead(int id) async {
    calls.add('markNotificationRead:$id');
    return notificationsResult.first;
  }

  @override
  Future<void> markAllNotificationsRead() async {
    calls.add('markAllNotificationsRead');
  }

  @override
  Future<NotificationPreferences> notificationPreferences() async {
    calls.add('notificationPreferences');
    return preferencesResult;
  }

  @override
  Future<NotificationPreferences> updateNotificationPreferences(
    NotificationPreferences preferences,
  ) async {
    calls.add('updateNotificationPreferences');
    return preferences;
  }

  @override
  Future<SellerProfile> sellerProfile() async {
    calls.add('sellerProfile');
    if (sellerProfileError != null) throw sellerProfileError!;
    if (sellerProfileResult == null) {
      throw const ApiException(
        code: 'SELLER_PROFILE_NOT_FOUND',
        message: 'No seller profile found.',
        statusCode: 404,
      );
    }
    return sellerProfileResult!;
  }

  @override
  Future<PayoutAccount> sellerPayoutAccount() async {
    calls.add('sellerPayoutAccount');
    return payoutResult;
  }

  @override
  Future<SellerDashboard> sellerDashboard() async {
    calls.add('sellerDashboard');
    return sellerDashboardResult;
  }

  @override
  Future<SellerAnalytics> sellerAnalytics() async {
    calls.add('sellerAnalytics');
    return sellerAnalyticsResult;
  }

  @override
  Future<List<Listing>> listings({String? query, String? category, bool mine = false}) async {
    calls.add('listings:$mine');
    return sellerListingsResult;
  }

  @override
  Future<List<Order>> sellerOrders() async {
    calls.add('sellerOrders');
    return sellerOrdersResult;
  }

  @override
  Future<List<Auction>> sellerAuctions({String? status}) async {
    calls.add('sellerAuctions:$status');
    return sellerAuctionsResult;
  }

  @override
  Future<List<Payout>> sellerPayouts() async {
    calls.add('sellerPayouts');
    return sellerPayoutsResult;
  }

  @override
  Future<List<Shipment>> shipments(int orderId) async {
    calls.add('shipments:$orderId');
    return shipmentsResult;
  }

  @override
  Future<User> me() async {
    calls.add('me');
    return meResult;
  }

  static const testUser = User(
    id: 1,
    name: 'Test Buyer',
    email: 'buyer@example.test',
    status: 'active',
    roles: ['buyer', 'seller'],
  );

  @override
  Future<Map<String, dynamic>> login(String email, String password) async {
    calls.add('login:$email');
    if (authFails) {
      throw const ApiException(
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
        statusCode: 401,
      );
    }
    return loginResult ?? {'token': 'test-token', 'user': testUser};
  }

  @override
  Future<Map<String, dynamic>> verifyMfa({
    required String challengeToken,
    String? code,
    String? recoveryCode,
  }) async {
    calls.add('verifyMfa:$challengeToken');
    return verifyMfaResult ?? {'token': 'test-token', 'user': testUser};
  }

  @override
  Future<Map<String, dynamic>> register(String name, String email, String password) async {
    calls.add('register:$email');
    if (authFails) {
      throw const ApiException(
        code: 'VALIDATION_ERROR',
        message: 'Unable to create account.',
        statusCode: 422,
      );
    }
    return {'token': 'test-token', 'user': testUser};
  }

  @override
  Future<List<Category>> categories() async {
    calls.add('categories');
    return categoriesResult;
  }

  @override
  Future<List<Auction>> auctions({
    String? query,
    String? category,
    String? sort,
    int perPage = 48,
  }) async {
    calls.add('auctions:$query:$category:$sort');
    return auctionsResult;
  }
}
