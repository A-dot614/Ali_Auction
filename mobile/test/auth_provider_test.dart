import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'package:aliauction_mobile/core/api/api_client.dart';
import 'package:aliauction_mobile/core/api/endpoints.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';
import 'package:aliauction_mobile/features/auth/auth_provider.dart';

import 'support/fakes.dart';

void main() {
  test('401 handling clears token and user and marks the session expired', () async {
    final store = InMemoryTokenStore();
    await store.save('stale-token');
    final auth = AuthProvider(
      endpoints: MockEndpoints(),
      tokenStore: store,
    );
    await auth.bootstrap();
    expect(auth.isAuthenticated, isTrue);

    await auth.handleUnauthorized();

    expect(await store.read(), isNull);
    expect(auth.user, isNull);
    expect(auth.isAuthenticated, isFalse);
    expect(auth.sessionExpired, isTrue);
    expect(auth.error, contains('session expired'));
  });

  test('a transient bootstrap failure keeps the stored token', () async {
    final store = InMemoryTokenStore();
    await store.save('token-123');
    final api = ApiClient(
      baseUrl: 'https://api.example.test/api/v1',
      tokenStore: store,
      httpClient: FakeHttp((_, __) async => throw const SocketException('offline')),
    );
    final auth = AuthProvider(endpoints: Endpoints(api), tokenStore: store);

    await auth.bootstrap();

    expect(await store.read(), 'token-123');
    expect(auth.isAuthenticated, isFalse);
    expect(auth.error, contains('session was kept'));
  });

  test('an MFA challenge from login does not store a token', () async {
    final store = InMemoryTokenStore();
    final endpoints = MockEndpoints()
      ..loginResult = const {
        'mfa_required': true,
        'challenge_token': 'challenge-123',
        'mfa_message': 'Enter your second factor',
      };
    final auth = AuthProvider(endpoints: endpoints, tokenStore: store);

    final success = await auth.login('buyer@example.test', 'password123');

    expect(success, isFalse);
    expect(await store.read(), isNull);
    expect(auth.isAuthenticated, isFalse);
    expect(auth.mfaChallenge?.challengeToken, 'challenge-123');
    expect(auth.mfaChallenge?.message, 'Enter your second factor');
  });

  test('submitting a challenge stores the session returned by the server', () async {
    final store = InMemoryTokenStore();
    final endpoints = MockEndpoints()
      ..loginResult = const {
        'mfa_required': true,
        'challenge_token': 'challenge-123',
      }
      ..verifyMfaResult = {
        'token': 'mfa-token',
        'user': MockEndpoints.testUser,
      };
    final auth = AuthProvider(endpoints: endpoints, tokenStore: store);
    await auth.login('buyer@example.test', 'password123');

    final success = await auth.submitMfaChallenge(code: '123456');

    expect(success, isTrue);
    expect(endpoints.calls, contains('verifyMfa:challenge-123'));
    expect(await store.read(), 'mfa-token');
    expect(auth.isAuthenticated, isTrue);
    expect(auth.mfaChallenge, isNull);
  });

  test('a failed challenge keeps the user on the challenge step', () async {
    final store = InMemoryTokenStore();
    final endpoints = MockEndpoints()
      ..loginResult = const {
        'mfa_required': true,
        'challenge_token': 'challenge-123',
      };
    final auth = AuthProvider(endpoints: endpoints, tokenStore: store);
    await auth.login('buyer@example.test', 'password123');

    endpoints.verifyMfaResult = {
      'mfa_required': true,
      'challenge_token': 'challenge-456',
    };
    final success = await auth.submitMfaChallenge(recoveryCode: 'recovery-1');

    expect(success, isFalse);
    expect(await store.read(), isNull);
    expect(auth.mfaChallenge?.challengeToken, 'challenge-456');
  });
}
