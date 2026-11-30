import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:aliauction_mobile/app.dart';
import 'package:aliauction_mobile/core/models/models.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';
import 'package:aliauction_mobile/features/auth/auth_provider.dart';

import 'support/fakes.dart';

Future<void> _pumpAppWithRole(
  WidgetTester tester, {
  required List<String> roles,
  required MockEndpoints endpoints,
}) async {
  final store = InMemoryTokenStore();
  await store.save('test-token');
  endpoints.meResult = User(
    id: 1,
    name: 'Test User',
    email: 'buyer@example.test',
    status: 'active',
    roles: roles,
  );
  final auth = AuthProvider(endpoints: endpoints, tokenStore: store);
  await auth.bootstrap();

  await tester.pumpWidget(
    ChangeNotifierProvider<AuthProvider>.value(
      value: auth,
      child: AliAuctionApp(
        apiBaseUrl: 'https://api.example.test/api/v1',
        tokenStore: store,
        endpoints: endpoints,
        authProvider: auth,
      ),
    ),
  );
  await tester.pumpAndSettle();
}

Future<void> _pushSellerDashboard(WidgetTester tester) async {
  final navigator = tester.state<NavigatorState>(find.byType(Navigator));
  navigator.pushNamed('/seller/dashboard');
  await tester.pumpAndSettle();
}

void main() {
  test('sellerRouteNames covers every named seller route', () {
    expect(
      sellerRouteNames,
      containsAll(<String>[
        '/seller/profile',
        '/seller/dashboard',
        '/seller/listings',
        '/seller/orders',
        '/seller/shipment',
        '/seller/auctions',
        '/seller/payouts',
      ]),
    );
    expect(isSellerRoute('/seller/dashboard'), isTrue);
    expect(isSellerRoute('/dashboard'), isFalse);
    expect(isSellerRoute(null), isFalse);
  });

  testWidgets('a buyer cannot reach a named seller route', (tester) async {
    final endpoints = MockEndpoints();
    await _pumpAppWithRole(tester, roles: const ['buyer'], endpoints: endpoints);

    await _pushSellerDashboard(tester);

    expect(find.text('Seller access required'), findsOneWidget);
    expect(find.text('Seller dashboard'), findsNothing);
    expect(endpoints.calls, isNot(contains('sellerDashboard')));
  });

  testWidgets('a seller can reach a named seller route', (tester) async {
    final endpoints = MockEndpoints();
    await _pumpAppWithRole(
      tester,
      roles: const ['buyer', 'seller'],
      endpoints: endpoints,
    );

    await _pushSellerDashboard(tester);

    expect(find.text('Seller access required'), findsNothing);
    expect(find.text('Seller dashboard'), findsOneWidget);
    expect(endpoints.calls, contains('sellerDashboard'));
  });

  testWidgets('an unauthenticated user sees the safe seller state', (tester) async {
    final endpoints = MockEndpoints();
    final auth = AuthProvider(endpoints: endpoints, tokenStore: InMemoryTokenStore());
    await auth.bootstrap();

    await tester.pumpWidget(
      ChangeNotifierProvider<AuthProvider>.value(
        value: auth,
        child: AliAuctionApp(
          apiBaseUrl: 'https://api.example.test/api/v1',
          tokenStore: InMemoryTokenStore(),
          endpoints: endpoints,
          authProvider: auth,
        ),
      ),
    );
    await tester.pumpAndSettle();

    // AuthGate shows login first; open the seller route explicitly to prove
    // the guard itself refuses unauthenticated access.
    final navigator = tester.state<NavigatorState>(find.byType(Navigator));
    navigator.pushNamed('/seller/dashboard');
    await tester.pumpAndSettle();

    expect(find.text('Seller access required'), findsOneWidget);
    expect(endpoints.calls, isNot(contains('sellerDashboard')));
  });
}
