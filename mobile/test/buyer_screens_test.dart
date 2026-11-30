import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:aliauction_mobile/core/api/api_exception.dart';
import 'package:aliauction_mobile/core/models/models.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';
import 'package:aliauction_mobile/features/account/dashboard_screen.dart';
import 'package:aliauction_mobile/features/account/notifications_screen.dart';
import 'package:aliauction_mobile/features/account/recently_viewed_screen.dart';
import 'package:aliauction_mobile/features/account/watchlist_screen.dart';
import 'package:aliauction_mobile/features/auth/auth_provider.dart';

import 'support/fakes.dart';

Widget _pump(Widget child, {AuthProvider? auth}) => ChangeNotifierProvider<AuthProvider>.value(
      value: auth ?? AuthProvider(endpoints: MockEndpoints(), tokenStore: InMemoryTokenStore()),
      child: MaterialApp(home: child),
    );

void main() {
  testWidgets('watchlist lists saved auctions and removes one', (tester) async {
    final endpoints = MockEndpoints()
      ..watchlistResult = const [MockEndpoints.testAuction];

    await tester.pumpWidget(_pump(WatchlistScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('Vintage camera'), findsOneWidget);
    expect(find.textContaining('3 bids'), findsOneWidget);
    expect(endpoints.calls, contains('watchlist'));

    await tester.tap(find.byTooltip('Remove from watchlist'));
    await tester.pumpAndSettle();

    expect(endpoints.calls, contains('removeFromWatchlist:11'));
    expect(find.text('Removed from your watchlist.'), findsOneWidget);
  });

  testWidgets('watchlist renders an API error with a retry action', (tester) async {
    final endpoints = MockEndpoints()
      ..watchlistError = const ApiException(
        code: 'NETWORK_ERROR',
        message: 'No network connection.',
        statusCode: -1,
      );

    await tester.pumpWidget(_pump(WatchlistScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('No network connection.'), findsOneWidget);
    expect(find.byType(FilledButton), findsOneWidget);

    await tester.tap(find.text('Try again'));
    await tester.pumpAndSettle();
    expect(endpoints.calls.where((call) => call == 'watchlist').length, 2);
  });

  testWidgets('buyer dashboard shows metrics and the seller shortcut', (tester) async {
    final endpoints = MockEndpoints();
    final store = InMemoryTokenStore();
    await store.save('token-123');
    final auth = AuthProvider(endpoints: endpoints, tokenStore: store);
    await auth.bootstrap();

    await tester.pumpWidget(
      _pump(DashboardScreen(endpoints: endpoints), auth: auth),
    );
    await tester.pumpAndSettle();

    expect(find.text('My dashboard'), findsOneWidget);
    expect(find.text('Welcome back, Test Buyer'), findsOneWidget);
    expect(find.text('Active bids'), findsOneWidget);
    expect(find.text('Unread notifications'), findsOneWidget);

    // Shortcuts sit below the metrics in the scrollable body.
    await tester.drag(find.byType(SingleChildScrollView).first, const Offset(0, -900));
    await tester.pumpAndSettle();
    expect(find.text('Seller centre'), findsOneWidget);
    expect(endpoints.calls, contains('dashboard'));
  });

  testWidgets('notifications list unread items and marks one read', (tester) async {
    final endpoints = MockEndpoints()
      ..notificationsResult = const [
        AppNotification(
          id: 4,
          type: 'outbid',
          title: 'Outbid',
          body: 'Someone bid higher.',
          createdAt: '2026-11-22T12:00:00Z',
        ),
      ];

    await tester.pumpWidget(_pump(NotificationsScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('Outbid'), findsOneWidget);
    expect(find.text('Someone bid higher.'), findsOneWidget);
    expect(find.byTooltip('Mark as read'), findsOneWidget);

    await tester.tap(find.byTooltip('Mark as read'));
    await tester.pumpAndSettle();

    expect(endpoints.calls, contains('markNotificationRead:4'));
  });

  testWidgets('recently viewed shows the empty state', (tester) async {
    final endpoints = MockEndpoints();

    await tester.pumpWidget(_pump(RecentlyViewedScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('Recently viewed'), findsOneWidget);
    expect(find.text('You have not viewed any auctions yet.'), findsOneWidget);
    expect(endpoints.calls, contains('recentlyViewed'));
  });
}
