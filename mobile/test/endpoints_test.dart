import 'package:flutter_test/flutter_test.dart';

import 'package:aliauction_mobile/core/api/api_client.dart';
import 'package:aliauction_mobile/core/api/endpoints.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';

import 'support/fakes.dart';

void main() {
  group('Endpoints mappings', () {
    test('watchlist list, add and remove use the documented paths', () async {
      final captured = FakeHttp((request, body) async {
        if (request.method == 'GET') {
          return jsonResponse(200, {
            'data': [
              {
                'id': 11,
                'status': 'active',
                'currency': 'CAD',
                'current_price_minor': 12345,
                'minimum_next_bid_minor': 12500,
                'starts_at': '2026-11-22T10:00:00Z',
                'ends_at': '2026-11-23T10:00:00Z',
                'server_time': '2026-11-22T12:00:00Z',
                'is_open': true,
                'bid_count': 3,
              },
            ],
          });
        }
        return jsonResponse(request.method == 'POST' ? 201 : 200, {
          'data': {'message': 'ok'},
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final items = await endpoints.watchlist(perPage: 25);
      await endpoints.addToWatchlist(11);
      await endpoints.removeFromWatchlist(11);

      expect(items.single.id, 11);
      expect(captured.requests[0].url, endsWith('/me/watchlist?per_page=25'));
      expect(captured.requests[1].method, 'POST');
      expect(captured.requests[1].url, endsWith('/auctions/11/watchlist'));
      expect(captured.requests[2].method, 'DELETE');
    });

    test('recently viewed record, list and clear use /me/recently-viewed', () async {
      final captured = FakeHttp((request, _) async {
        if (request.method == 'GET') {
          return jsonResponse(200, {'data': []});
        }
        return jsonResponse(request.method == 'POST' ? 201 : 200, {
          'data': {'ok': true},
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      await endpoints.recordRecentlyViewed(7);
      expect(await endpoints.recentlyViewed(), isEmpty);
      await endpoints.clearRecentlyViewed();

      expect(captured.requests[0].method, 'POST');
      expect(captured.requests[0].url, endsWith('/me/recently-viewed/7'));
      expect(captured.requests[1].url, endsWith('/me/recently-viewed?per_page=20'));
      expect(captured.requests[2].method, 'DELETE');
    });

    test('buyer dashboard reads flattened and nested counts', () async {
      final api = apiClientWith((_, __) async => jsonResponse(200, {
            'data': {
              'active_bids': 3,
              'leading_bids': 2,
              'won_auctions': 1,
              'orders': 4,
              'orders_awaiting_payment': 2,
              'unread_notifications': 6,
              'counts': {'watchlist_count': 9},
            },
          }));

      final dashboard = await Endpoints(api).dashboard();

      expect(dashboard.activeBids, 3);
      expect(dashboard.leadingBids, 2);
      expect(dashboard.wonAuctions, 1);
      expect(dashboard.awaitingPayment, 2);
      expect(dashboard.watchlistCount, 9);
    });

    test('notifications list, read, read-all and preferences round-trip', () async {
      final captured = FakeHttp((request, _) async {
        if (request.method == 'GET' && request.url.path.endsWith('/notifications')) {
          return jsonResponse(200, {
            'data': [
              {
                'id': 4,
                'type': 'outbid',
                'title': 'Outbid',
                'body': 'Someone bid higher.',
                'read_at': null,
                'created_at': '2026-11-22T12:00:00Z',
              },
            ],
          });
        }
        if (request.method == 'GET') {
          return jsonResponse(200, {
            'data': {
              'email_enabled': false,
              'topics': {
                'outbid': {'in_app': true, 'email': false},
                'shipping': {'in_app': false, 'email': true},
              },
            },
          });
        }
        return jsonResponse(200, {
          'data': {
            'email_enabled': true,
            'topics': {
              'outbid': {'in_app': true, 'email': false},
            },
          },
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final notifications = await endpoints.notifications(perPage: 15);
      await endpoints.markNotificationRead(4);
      await endpoints.markAllNotificationsRead();
      final preferences = await endpoints.notificationPreferences();
      final updated = preferences.copyWith(emailEnabled: true);
      final saved = await endpoints.updateNotificationPreferences(updated);

      expect(notifications.single.title, 'Outbid');
      expect(notifications.single.isRead, isFalse);
      expect(preferences.emailEnabled, isFalse);
      expect(preferences.topics['shipping']!.email, isTrue);
      expect(saved.emailEnabled, isTrue);
      expect(captured.requests[1].url, endsWith('/notifications/4/read'));
      expect(captured.requests[2].method, 'PATCH');
      expect(captured.requests[2].url, endsWith('/notifications/read-all'));
      expect(captured.requests[4].method, 'PUT');
      expect(captured.requests[4].body, contains('"email_enabled":true'));
    });

    test('shipments list, create and update send the right payloads', () async {
      final captured = FakeHttp((request, _) async {
        if (request.method == 'GET') {
          return jsonResponse(200, {
            'data': [
              {
                'id': 3,
                'order_id': 9,
                'carrier': 'Canada Post',
                'tracking_number': 'RR123',
                'status': 'shipped',
                'shipped_at': '2026-11-22T12:00:00Z',
              },
            ],
          });
        }
        return jsonResponse(200, {
          'data': {
            'id': 3,
            'order_id': 9,
            'carrier': 'Canada Post',
            'status': 'in_transit',
          },
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final items = await endpoints.shipments(9);
      await endpoints.createShipment(
        9,
        carrier: 'Canada Post',
        trackingNumber: 'RR123',
        status: 'shipped',
      );
      await endpoints.updateShipment(3, status: 'in_transit');

      expect(items.single.trackingNumber, 'RR123');
      expect(captured.requests[1].url, endsWith('/orders/9/shipments'));
      expect(captured.requests[1].body, contains('"idempotency_key"'));
      expect(captured.requests[2].method, 'PATCH');
      expect(captured.requests[2].url, endsWith('/shipments/3'));
      expect(captured.requests[2].body, contains('in_transit'));
    });

    test('dispute create, show and message use documented bodies', () async {
      final captured = FakeHttp((request, _) async {
        if (request.method == 'GET') {
          return jsonResponse(200, {
            'data': {
              'id': 6,
              'order_id': 9,
              'reason_code': 'not_received',
              'description': 'Never arrived',
              'status': 'open',
              'created_at': '2026-11-22T12:00:00Z',
              'messages': [
                {
                  'id': 1,
                  'user_id': 2,
                  'body': 'Checking now',
                  'created_at': '2026-11-22T12:10:00Z',
                },
              ],
            },
          });
        }
        return jsonResponse(201, {
          'data': {
            'id': 6,
            'order_id': 9,
            'reason_code': 'not_received',
            'description': 'Never arrived',
            'status': 'open',
            'created_at': '2026-11-22T12:00:00Z',
          },
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final created = await endpoints.createDispute(
        9,
        reasonCode: 'not_received',
        description: 'Never arrived',
      );
      final shown = await endpoints.dispute(6);
      await endpoints.postDisputeMessage(6, 'Any update?');

      expect(created.status, 'open');
      expect(shown.messages.single.body, 'Checking now');
      expect(captured.requests[0].body, contains('not_received'));
      expect(captured.requests[0].body, contains('idempotency_key'));
      expect(captured.requests[1].url, endsWith('/disputes/6'));
      expect(captured.requests[2].url, endsWith('/disputes/6/messages'));
      expect(captured.requests[2].body, '{"message":"Any update?"}');
    });

    test('seller dashboard and analytics parse real metric values', () async {
      final captured = FakeHttp((request, _) async {
        if (request.url.path.endsWith('/seller/dashboard')) {
          return jsonResponse(200, {
            'data': {
              'listings': 10,
              'published_listings': 4,
              'pending_listings': 2,
              'active_auctions': 3,
              'ended_auctions': 1,
              'sold_auctions': 1,
              'bids_received': 25,
              'unique_bidders': 8,
              'orders': 2,
              'gmv_minor': 500000,
              'pending_payout_minor': 10000,
            },
          });
        }
        return jsonResponse(200, {
          'data': {
            'sell_through_rate': 0.75,
            'sales_by_month': [
              {'month': '2026-11', 'orders': 2, 'total_minor': 500000},
            ],
            'top_listings': [
              {'listing_id': 5, 'title': 'Rare coin', 'bid_count': 12, 'hammer_price_minor': 90000},
            ],
          },
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final dashboard = await endpoints.sellerDashboard();
      final analytics = await endpoints.sellerAnalytics();

      expect(dashboard.listings, 10);
      expect(dashboard.gmvMinor, 500000);
      expect(analytics.sellThroughRate, 0.75);
      expect(analytics.salesByMonth.single.month, '2026-11');
      expect(analytics.topListings.single.title, 'Rare coin');
      expect(captured.requests[1].url, endsWith('/seller/analytics'));
    });

    test('seller profile, orders, auctions and payouts map to their models', () async {
      final captured = FakeHttp((request, _) async {
        final path = request.url.path;
        if (path.endsWith('/seller/profile')) {
          return jsonResponse(200, {
            'data': {
              'id': 2,
              'store_name': 'Test Store',
              'store_slug': 'test-store',
              'seller_type': 'individual',
              'description': 'Books',
              'verification_status': 'not_submitted',
              'status': 'active',
            },
          });
        }
        if (path.endsWith('/seller/orders')) {
          return jsonResponse(200, {
            'data': [
              {
                'id': 9,
                'tracking_reference': 'AA-9',
                'status': 'paid',
                'payment_status': 'paid',
                'total_minor': 10000,
                'currency': 'CAD',
                'created_at': '2026-11-22T10:00:00Z',
              },
            ],
          });
        }
        if (path.endsWith('/seller/auctions')) {
          return jsonResponse(200, {'data': []});
        }
        return jsonResponse(200, {
          'data': [
            {
              'id': 1,
              'amount_minor': 5000,
              'currency': 'CAD',
              'status': 'pending_approval',
              'created_at': '2026-11-22T10:00:00Z',
            },
          ],
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final profile = await endpoints.sellerProfile();
      final orders = await endpoints.sellerOrders();
      await endpoints.sellerAuctions(status: 'active');
      final payouts = await endpoints.sellerPayouts();

      expect(profile.storeName, 'Test Store');
      expect(profile.verificationStatus, 'not_submitted');
      expect(orders.single.trackingReference, 'AA-9');
      expect(payouts.single.status, 'pending_approval');
      expect(captured.requests[2].url, endsWith('/seller/auctions?status=active'));
      expect(captured.requests[3].url, endsWith('/seller/payouts'));
    });

    test('profile edit, password recovery and categories hit the right endpoints', () async {
      final captured = FakeHttp((request, _) async {
        if (request.url.path.endsWith('/categories')) {
          return jsonResponse(200, {
            'data': [
              {'id': 1, 'name': 'Art', 'slug': 'art'},
            ],
          });
        }
        return jsonResponse(200, {
          'data': {
            'id': 1,
            'name': 'Renamed',
            'email': 'buyer@example.test',
            'status': 'active',
            'phone': '555-0100',
            'province_code': 'ON',
          },
        });
      });
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      final user = await endpoints.updateProfile({
        'name': 'Renamed',
        'phone': '555-0100',
        'province_code': 'ON',
      });
      await endpoints.forgotPassword('buyer@example.test');
      await endpoints.resetPassword(
        token: 'reset-token',
        email: 'buyer@example.test',
        password: 'newpassword',
        passwordConfirmation: 'newpassword',
      );
      final categories = await endpoints.categories();

      expect(user.provinceCode, 'ON');
      expect(categories.single.slug, 'art');
      expect(captured.requests[0].method, 'PATCH');
      expect(captured.requests[0].url, endsWith('/me'));
      expect(captured.requests[0].body, contains('province_code'));
      expect(captured.requests[1].url, endsWith('/auth/forgot-password'));
      expect(captured.requests[2].url, endsWith('/auth/reset-password'));
      expect(captured.requests[2].body, contains('password_confirmation'));
    });

    test('auction browse forwards q, category and sort to the server', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {'data': []}));
      final endpoints = Endpoints(ApiClient(
        baseUrl: 'https://api.example.test/api/v1',
        tokenStore: InMemoryTokenStore(),
        httpClient: captured,
      ));

      await endpoints.auctions(
        query: 'vintage camera',
        category: 'electronics',
        sort: 'price_asc',
      );

      final url = Uri.parse(captured.last.url);
      expect(url.queryParameters['q'], 'vintage camera');
      expect(url.queryParameters['category'], 'electronics');
      expect(url.queryParameters['sort'], 'price_asc');
      expect(url.queryParameters['per_page'], '48');
    });
  });
}
