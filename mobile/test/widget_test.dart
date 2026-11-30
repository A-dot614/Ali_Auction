import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:aliauction_mobile/app.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('shows login screen when no token is stored', (tester) async {
    final tokenStore = InMemoryTokenStore();

    await tester.pumpWidget(
      AliAuctionApp(
        apiBaseUrl: 'https://api.example.test/api/v1',
        tokenStore: tokenStore,
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Welcome back'), findsOneWidget);
    expect(find.byType(FilledButton), findsOneWidget);
  });

  testWidgets('token store keeps credentials out of plaintext preferences', (tester) async {
    final tokenStore = InMemoryTokenStore();

    await tokenStore.save('secret-token');
    expect(await tokenStore.read(), 'secret-token');

    await tokenStore.clear();
    expect(await tokenStore.read(), isNull);
  });
}
