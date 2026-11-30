import 'package:flutter_test/flutter_test.dart';

import 'package:aliauction_mobile/core/api/api_client.dart';
import 'package:aliauction_mobile/core/api/endpoints.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';

import 'support/fakes.dart';

Endpoints _endpoints(FakeHttp http) => Endpoints(ApiClient(
      baseUrl: 'https://api.example.test/api/v1',
      tokenStore: InMemoryTokenStore(),
      httpClient: http,
    ));

const Map<String, dynamic> testUserJson = {
  'id': 1,
  'name': 'Test User',
  'email': 'buyer@example.test',
  'status': 'active',
};

void main() {
  group('email verification endpoints', () {
    test('verifyEmail sends id, hash and signed link arguments', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {
            'data': testUserJson,
            'message': 'Verified.',
          }));

      await _endpoints(captured).verifyEmail(
        id: 'u 1',
        hash: 'a/b+c',
        token: 'tok',
        expires: '1700000000',
        signature: 'abc%3D',
      );

      expect(captured.last.method, 'GET');
      expect(
        captured.last.url,
        contains('/auth/verify-email/u%201/a%2Fb%2Bc'),
      );
      final uri = Uri.parse(captured.last.url);
      expect(uri.queryParameters['expires'], '1700000000');
      expect(uri.queryParameters['signature'], 'abc%3D');
      expect(uri.queryParameters['token'], 'tok');
    });

    test('verifyEmail can fall back to a token in place of the hash', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {'data': {}}));

      await _endpoints(captured).verifyEmail(id: '7', hash: '', token: 'link-token');

      expect(captured.last.url, contains('/auth/verify-email/7/link-token'));
      expect(Uri.parse(captured.last.url).queryParameters.containsKey('token'), isFalse);
    });

    test('resendVerification posts to the documented path', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {
            'message': 'Verification email sent.',
          }));

      await _endpoints(captured).resendVerification();

      expect(captured.last.method, 'POST');
      expect(captured.last.url, endsWith('/auth/verify-email/resend'));
      expect(captured.last.body, '');
    });
  });

  group('MFA endpoints', () {
    test('status, enroll, confirm, disable and regenerate match the contract', () async {
      final captured = FakeHttp((request, _) async {
        final path = request.url.path;
        if (path.endsWith('/auth/mfa')) {
          return jsonResponse(200, {
            'data': {
              'enabled': true,
              'enrolled': true,
              'required': false,
              'confirmed_at': '2026-11-22T12:00:00Z',
            },
          });
        }
        if (path.endsWith('/auth/mfa/enroll')) {
          return jsonResponse(200, {
            'data': {
              'secret': 'JBSWY3DPEHPK3PXP',
              'provisioning_uri': 'otpauth://totp/AliAuction:test?secret=JBSWY3DPEHPK3PXP',
            },
          });
        }
        if (path.endsWith('/auth/mfa/confirm')) {
          return jsonResponse(200, {
            'data': {'enabled': true, 'recovery_codes': ['code-a', 'code-b']},
          });
        }
        if (path.endsWith('/auth/mfa/recovery-codes')) {
          return jsonResponse(200, {
            'data': {'recovery_codes': ['new-a', 'new-b']},
          });
        }
        return jsonResponse(200, {'data': {'message': 'disabled'}});
      });
      final endpoints = _endpoints(captured);

      final status = await endpoints.mfaStatus();
      final enrollment = await endpoints.enrollMfa();
      final confirmation = await endpoints.confirmMfa('123456');
      await endpoints.disableMfa(recoveryCode: 'recovery-1');
      final newCodes = await endpoints.regenerateMfaRecoveryCodes();

      expect(status.enabled, isTrue);
      expect(status.enrolled, isTrue);
      expect(status.required, isFalse);
      expect(status.confirmedAt, '2026-11-22T12:00:00Z');
      expect(enrollment.secret, 'JBSWY3DPEHPK3PXP');
      expect(enrollment.provisioningUri, contains('otpauth://'));
      expect(confirmation.enabled, isTrue);
      expect(confirmation.recoveryCodes, ['code-a', 'code-b']);
      expect(newCodes, ['new-a', 'new-b']);
      expect(captured.requests[0].url, endsWith('/auth/mfa'));
      expect(captured.requests[1].method, 'POST');
      expect(captured.requests[1].url, endsWith('/auth/mfa/enroll'));
      expect(captured.requests[2].body, '{"code":"123456"}');
      expect(captured.requests[3].url, endsWith('/auth/mfa/disable'));
      expect(captured.requests[3].body, '{"recovery_code":"recovery-1"}');
      expect(captured.requests[4].url, endsWith('/auth/mfa/recovery-codes'));
    });

    test('disable also accepts an authenticator code', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {'data': {}}));

      await _endpoints(captured).disableMfa(code: '654321');

      expect(captured.last.body, '{"code":"654321"}');
    });
  });

  group('MFA challenge parsing', () {
    test('login parses the challenge envelope instead of a token', () async {
      final endpoints = _endpoints(FakeHttp((_, __) async => jsonResponse(200, {
            'data': {
              'mfa_required': true,
              'challenge_token': 'challenge-1',
              'message': 'Enter your code',
            },
          })));

      final result = await endpoints.login('buyer@example.test', 'password123');

      expect(result['mfa_required'], isTrue);
      expect(result['challenge_token'], 'challenge-1');
      expect(result['mfa_message'], 'Enter your code');
      expect(result.containsKey('token'), isFalse);
    });

    test('normal login envelopes are unchanged', () async {
      final endpoints = _endpoints(FakeHttp((_, __) async => jsonResponse(200, {
            'data': testUserJson,
            'meta': {'token': 'plain-token'},
          })));

      final result = await endpoints.login('buyer@example.test', 'password123');

      expect(result['token'], 'plain-token');
      expect((result['user'] as dynamic).email, 'buyer@example.test');
      expect(result.containsKey('mfa_required'), isFalse);
    });

    test('verifyMfa sends the challenge with a code and parses the login envelope', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {
            'data': testUserJson,
            'meta': {'token': 'verified-token'},
          }));

      final result = await _endpoints(captured).verifyMfa(
        challengeToken: 'challenge-1',
        code: '123456',
      );

      expect(captured.last.url, endsWith('/auth/mfa/verify'));
      expect(
        captured.last.body,
        '{"challenge_token":"challenge-1","code":"123456"}',
      );
      expect(result['token'], 'verified-token');
      expect(result.containsKey('mfa_required'), isFalse);
    });

    test('verifyMfa accepts a recovery code', () async {
      final captured = FakeHttp((_, __) async => jsonResponse(200, {
            'data': testUserJson,
            'meta': {'token': 'verified-token'},
          }));

      await _endpoints(captured).verifyMfa(
        challengeToken: 'challenge-1',
        recoveryCode: 'recovery-1',
      );

      expect(
        captured.last.body,
        '{"challenge_token":"challenge-1","recovery_code":"recovery-1"}',
      );
    });
  });
}
