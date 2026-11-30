import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:aliauction_mobile/core/storage/token_store.dart';
import 'package:aliauction_mobile/features/auth/auth_provider.dart';
import 'package:aliauction_mobile/features/auth/login_screen.dart';
import 'package:aliauction_mobile/features/auth/register_screen.dart';

import 'support/fakes.dart';

Widget _app(AuthProvider auth) => ChangeNotifierProvider<AuthProvider>.value(
      value: auth,
      child: MaterialApp(
        routes: {
          '/login': (_) => const LoginScreen(),
          '/register': (_) => const RegisterScreen(),
          '/home': (_) => const Scaffold(body: Text('HOME ROUTE REACHED')),
        },
        initialRoute: '/login',
      ),
    );

void main() {
  testWidgets('login replaces the login route with /home', (tester) async {
    final endpoints = MockEndpoints();
    final auth = AuthProvider(endpoints: endpoints, tokenStore: InMemoryTokenStore());
    await auth.bootstrap();
    await tester.pumpWidget(_app(auth));
    await tester.pumpAndSettle();

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'buyer@example.test');
    await tester.enterText(fields.at(1), 'password123');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();

    expect(find.text('HOME ROUTE REACHED'), findsOneWidget);
    expect(find.text('Welcome back'), findsNothing);
    expect(endpoints.calls, contains('login:buyer@example.test'));
    expect(auth.isAuthenticated, isTrue);
  });

  testWidgets('registration replaces the register route with /home', (tester) async {
    final endpoints = MockEndpoints();
    final auth = AuthProvider(endpoints: endpoints, tokenStore: InMemoryTokenStore());
    await auth.bootstrap();
    await tester.pumpWidget(_app(auth));
    await tester.tap(find.text('Create an account'));
    await tester.pumpAndSettle();

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'New Buyer');
    await tester.enterText(fields.at(1), 'new@example.test');
    await tester.enterText(fields.at(2), 'password123');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();

    expect(find.text('HOME ROUTE REACHED'), findsOneWidget);
    expect(find.text('Join AliAuction.ca'), findsNothing);
    expect(endpoints.calls, contains('register:new@example.test'));
    expect(auth.isAuthenticated, isTrue);
  });

  testWidgets('failed login stays on the form', (tester) async {
    final endpoints = MockEndpoints()..authFails = true;
    final auth = AuthProvider(endpoints: endpoints, tokenStore: InMemoryTokenStore());
    await auth.bootstrap();
    await tester.pumpWidget(_app(auth));
    await tester.pumpAndSettle();

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'buyer@example.test');
    await tester.enterText(fields.at(1), 'wrong-password');
    await tester.tap(find.byType(FilledButton));
    await tester.pumpAndSettle();

    expect(find.text('HOME ROUTE REACHED'), findsNothing);
    expect(find.text('Welcome back'), findsOneWidget);
    expect(find.text('Invalid email or password.'), findsOneWidget);
    expect(auth.isAuthenticated, isFalse);
  });
}
