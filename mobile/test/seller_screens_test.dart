import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:aliauction_mobile/core/models/models.dart';
import 'package:aliauction_mobile/features/seller/seller_dashboard_screen.dart';
import 'package:aliauction_mobile/features/seller/seller_listings_screen.dart';
import 'package:aliauction_mobile/features/seller/seller_profile_screen.dart';

import 'support/fakes.dart';

Widget _pump(Widget child) => MaterialApp(home: child);

void main() {
  testWidgets('seller profile shows store status and verification disclaimer', (tester) async {
    final endpoints = MockEndpoints()
      ..sellerProfileResult = const SellerProfile(
        id: 2,
        storeName: 'Test Store',
        storeSlug: 'test-store',
        sellerType: 'individual',
        description: 'Books and cameras.',
        verificationStatus: 'not_submitted',
        status: 'active',
      );

    await tester.pumpWidget(_pump(SellerProfileScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('Test Store'), findsNWidgets(2));
    expect(find.text('Store slug: test-store'), findsOneWidget);
    expect(find.text('Verification status: not_submitted'), findsOneWidget);
    expect(
      find.textContaining('does not submit identity documents'),
      findsOneWidget,
    );
    expect(find.text('Edit store details'), findsOneWidget);
  });

  testWidgets('seller profile offers onboarding when no profile exists', (tester) async {
    final endpoints = MockEndpoints();

    await tester.pumpWidget(_pump(SellerProfileScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('Create your seller profile'), findsOneWidget);
    expect(find.text('Create seller profile'), findsOneWidget);
    expect(endpoints.calls, contains('sellerProfile'));
  });

  testWidgets('seller dashboard renders metrics, sales and top listings', (tester) async {
    final endpoints = MockEndpoints();

    await tester.pumpWidget(_pump(SellerDashboardScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('Seller dashboard'), findsOneWidget);
    expect(find.text('Overview'), findsOneWidget);

    // The rest of the metrics live further down the scrollable body.
    await tester.drag(find.byType(ListView).first, const Offset(0, -1200));
    await tester.pumpAndSettle();

    expect(find.text('Analytics'), findsOneWidget);
    expect(find.text('Sales by month'), findsOneWidget);
    expect(find.text('Vase'), findsOneWidget);
    expect(find.text('50.0%'), findsOneWidget);
    expect(endpoints.calls, contains('sellerDashboard'));
    expect(endpoints.calls, contains('sellerAnalytics'));
  });

  testWidgets('seller listings explain the photo-upload limitation', (tester) async {
    final endpoints = MockEndpoints()
      ..sellerListingsResult = const [
        Listing(
          id: 5,
          title: 'Vintage camera',
          slug: 'vintage-camera',
          description: 'Good condition.',
          status: 'published',
          currency: 'CAD',
          categoryName: 'Electronics',
        ),
      ];

    await tester.pumpWidget(_pump(SellerListingsScreen(endpoints: endpoints)));
    await tester.pumpAndSettle();

    expect(find.text('My listings'), findsOneWidget);
    expect(find.text('Vintage camera'), findsOneWidget);
    expect(
      find.textContaining('photo uploads is available in the web app'),
      findsOneWidget,
    );
    expect(endpoints.calls, contains('listings:true'));
  });
}
