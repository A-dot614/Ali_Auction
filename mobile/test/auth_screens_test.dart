import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import 'package:aliauction_mobile/core/models/models.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';
import 'package:aliauction_mobile/features/account/mfa_settings_screen.dart';
import 'package:aliauction_mobile/features/auth/auth_provider.dart';
import 'package:aliauction_mobile/features/auth/mfa_challenge_screen.dart';
import 'package:aliauction_mobile/features/auth/verification_screen.dart';

import 'support/fakes.dart';

class AuthFlowEndpoints extends MockEndpoints {
  final List<String> flows = [];

  MfaStatus status = const MfaStatus(
    enabled: false,
    enrolled: false,
    required: false,
  );
  MfaEnrollment enrollment = const MfaEnrollment(
    secret: 'LOCAL-TEST-SECRET',
    provisioningUri: 'otpauth://totp/AliAuction:test',
  );
  MfaConfirmation confirmation = const MfaConfirmation(
    enabled: true,
    recoveryCodes: ['recovery-one'],
  );

  @override
  Future<void> verifyEmail({
    required String id,
    required String hash,
    String? token,
    String? expires,
    String? signature,
  }) async {
    flows.add('verifyEmail:$id:$hash:$token:$expires:$signature');
  }

  @override
  Future<void> resendVerification() async {
    flows.add('resend');
  }

  @override
  Future<MfaStatus> mfaStatus() async {
    flows.add('status');
    return status;
  }

  @override
  Future<MfaEnrollment> enrollMfa() async {
    flows.add('enroll');
    return enrollment;
  }

  @override
  Future<MfaConfirmation> confirmMfa(String code) async {
    flows.add('confirm:$code');
    return confirmation;
  }

  @override
  Future<void> disableMfa({String? code, String? recoveryCode}) async {
    flows.add('disable');
  }

  @override
  Future<List<String>> regenerateMfaRecoveryCodes() async {
    flows.add('regenerate');
    return const ['recovery-two'];
  }
}

void main() {
  testWidgets('verification screen accepts link arguments and resends', (tester) async {
    final endpoints = AuthFlowEndpoints();

    await tester.pumpWidget(
      MaterialApp(
        home: VerificationScreen(
          endpoints: endpoints,
          email: 'buyer@example.test',
          id: '7',
          hash: 'hash-1',
          expires: '1700000000',
          signature: 'sig',
        ),
      ),
    );
    await tester.pumpAndSettle();

    final fields = tester.widgetList<TextFormField>(find.byType(TextFormField)).toList();
    expect(
      fields.map((field) => field.controller?.text ?? '').toList(),
      containsAll(<String>['7', 'hash-1', '1700000000', 'sig']),
    );
    expect(endpoints.flows, contains('verifyEmail:7:hash-1:null:1700000000:sig'));

    await tester.scrollUntilVisible(
      find.text('Resend verification request'),
      200,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.pumpAndSettle();
    await tester.tap(find.text('Resend verification request'));
    await tester.pumpAndSettle();

    expect(endpoints.flows, contains('resend'));
    expect(find.text('The server accepted the resend request.'), findsOneWidget);
  });

  testWidgets('MFA challenge completes login and returns home', (tester) async {
    final endpoints = AuthFlowEndpoints()
      ..loginResult = const {
        'mfa_required': true,
        'challenge_token': 'challenge-1',
        'message': 'Enter your second factor',
      };
    final store = InMemoryTokenStore();
    final auth = AuthProvider(endpoints: endpoints, tokenStore: store);
    await auth.login('buyer@example.test', 'password123');

    await tester.pumpWidget(
      ChangeNotifierProvider<AuthProvider>.value(
        value: auth,
        child: MaterialApp(
          home: MfaChallengeScreen(auth: auth),
          routes: {
            '/home': (_) => const Scaffold(body: Text('HOME AFTER MFA')),
          },
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Enter your second factor'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).first, '123456');
    await tester.tap(find.text('Verify and continue'));
    await tester.pumpAndSettle();

    expect(endpoints.calls, contains('verifyMfa:challenge-1'));
    expect(await store.read(), 'test-token');
    expect(find.text('HOME AFTER MFA'), findsOneWidget);
  });

  testWidgets('MFA settings enroll and confirm flow shows recovery codes', (tester) async {
    final endpoints = AuthFlowEndpoints();

    await tester.pumpWidget(
      MaterialApp(home: MfaSettingsScreen(endpoints: endpoints)),
    );
    await tester.pumpAndSettle();

    expect(find.text('Enabled: false · Enrolled: false · Required by server: false'),
        findsOneWidget);
    await tester.tap(find.text('Start enrollment'));
    await tester.pumpAndSettle();

    expect(find.text('LOCAL-TEST-SECRET'), findsOneWidget);
    await tester.enterText(find.byType(TextFormField).first, '123456');
    await tester.tap(find.text('Confirm and enable'));
    await tester.pumpAndSettle();

    expect(endpoints.flows, contains('confirm:123456'));
    expect(find.text('recovery-one'), findsOneWidget);
    expect(find.text('Two-factor authentication is enabled.'), findsOneWidget);
  });
}
