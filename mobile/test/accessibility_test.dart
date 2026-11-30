import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:aliauction_mobile/core/storage/token_store.dart';
import 'package:aliauction_mobile/core/theme/app_theme.dart';
import 'package:aliauction_mobile/core/widgets/async_states.dart';
import 'package:aliauction_mobile/features/auth/auth_provider.dart';
import 'package:aliauction_mobile/features/auth/login_screen.dart';
import 'package:aliauction_mobile/features/account/profile_screen.dart';
import 'package:aliauction_mobile/features/marketplace/auction_countdown.dart';

import 'support/fakes.dart';

class FailingLogoutAuthProvider extends AuthProvider {
  FailingLogoutAuthProvider({required super.endpoints, required super.tokenStore});

  @override
  Future<void> logout() async => throw StateError('logout failed');
}

Semantics _liveRegionAncestor(WidgetTester tester, String text) => tester.widget<Semantics>(
      find.ancestor(
        of: find.text(text),
        matching: find.byType(Semantics),
      ).first,
    );

void main() {
  test('theme gives text, outlined and icon buttons 48px targets', () {
    final theme = AppTheme.light();

    expect(theme.textButtonTheme.style?.minimumSize?.resolve({}), AppTheme.minTouchTarget);
    expect(theme.outlinedButtonTheme.style?.minimumSize?.resolve({}), AppTheme.minTouchTarget);
    expect(theme.iconButtonTheme.style?.minimumSize?.resolve({}), AppTheme.minTouchTarget);
  });

  testWidgets('auth errors are announced as live regions', (tester) async {
    final endpoints = MockEndpoints()..authFails = true;
    final auth = AuthProvider(endpoints: endpoints, tokenStore: InMemoryTokenStore());
    await auth.bootstrap();

    await tester.pumpWidget(
      ChangeNotifierProvider<AuthProvider>.value(
        value: auth,
        child: const MaterialApp(home: LoginScreen()),
      ),
    );
    await tester.pumpAndSettle();

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'buyer@example.test');
    await tester.enterText(fields.at(1), 'wrong-password');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();

    expect(
      _liveRegionAncestor(tester, 'Invalid email or password.').properties.liveRegion,
      isTrue,
    );
  });

  testWidgets('changing status messages are live regions', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: Builder(
            builder: (context) => statusMessage(context, 'Saved.'),
          ),
        ),
      ),
    );

    expect(_liveRegionAncestor(tester, 'Saved.').properties.liveRegion, isTrue);
  });

  testWidgets('loadingState exposes a live region for its message', (tester) async {
    await tester.pumpWidget(MaterialApp(home: Scaffold(body: loadingState('Loading auctions…'))));

    expect(
      _liveRegionAncestor(tester, 'Loading auctions…').properties.liveRegion,
      isTrue,
    );
  });

  testWidgets('the countdown ticks without rebuilding its parent', (tester) async {
    var parentBuilds = 0;
    final fetchedAt = DateTime.now();
    // A periodic timer never lets pumpAndSettle finish; pump explicit frames.
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: Builder(
            builder: (context) {
              parentBuilds++;
              return AuctionCountdown(
                endsAt: '2099-01-01T00:00:00Z',
                serverTime: '2026-11-22T12:00:00Z',
                fetchedAt: fetchedAt,
              );
            },
          ),
        ),
      ),
    );
    await tester.pump();

    final buildsAfterFirstFrame = parentBuilds;
    expect(find.textContaining('Time remaining:'), findsOneWidget);

    // Two ticks would previously have rebuilt the entire detail screen twice.
    await tester.pump(const Duration(seconds: 1));
    await tester.pump(const Duration(seconds: 1));

    expect(parentBuilds, buildsAfterFirstFrame);
    expect(find.textContaining('Time remaining:'), findsOneWidget);
  });

  testWidgets('a failed logout re-enables the logout button', (tester) async {
    final store = InMemoryTokenStore();
    await store.save('test-token');
    final auth = FailingLogoutAuthProvider(
      endpoints: MockEndpoints(),
      tokenStore: store,
    );
    await auth.bootstrap();
    expect(auth.isAuthenticated, isTrue);

    await tester.pumpWidget(
      ChangeNotifierProvider<AuthProvider>.value(
        value: auth,
        child: const MaterialApp(home: ProfileScreen()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.scrollUntilVisible(
      find.text('Log out'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Log out'));
    await tester.pumpAndSettle();

    expect(find.text('Log out'), findsOneWidget);
    final button = tester.widget<FilledButton>(
      find.ancestor(of: find.text('Log out'), matching: find.byType(FilledButton)).first,
    );
    expect(button.onPressed, isNotNull);
  });
}
