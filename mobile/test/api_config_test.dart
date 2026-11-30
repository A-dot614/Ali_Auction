import 'package:flutter_test/flutter_test.dart';

import 'package:aliauction_mobile/core/utils/api_config.dart';

void main() {
  group('resolveApiBaseUrl', () {
    test('debug builds fall back to a clearly local emulator URL', () {
      expect(
        resolveApiBaseUrl(isRelease: false, definedUrl: ''),
        'http://10.0.2.2:8000/api/v1',
      );
      expect(debugApiBaseUrl, 'http://10.0.2.2:8000/api/v1');
    });

    test('debug builds may override the URL with a define', () {
      expect(
        resolveApiBaseUrl(isRelease: false, definedUrl: 'http://localhost:8000/api/v1'),
        'http://localhost:8000/api/v1',
      );
    });

    test('release builds require an explicit define and never a bundled domain', () {
      expect(
        () => resolveApiBaseUrl(isRelease: true, definedUrl: ''),
        throwsA(isA<StateError>().having(
          (error) => error.message,
          'message',
          contains('API_BASE_URL'),
        )),
      );
    });

    test('release builds accept an explicitly supplied HTTPS URL', () {
      const url = 'https://approved.invalid/api/v1';
      expect(
        resolveApiBaseUrl(isRelease: true, definedUrl: url),
        url,
      );
    });

    test('release builds reject plaintext HTTP without the test-only define', () {
      expect(
        () => resolveApiBaseUrl(
          isRelease: true,
          definedUrl: 'http://localhost:8000/api/v1',
        ),
        throwsA(isA<StateError>().having(
          (error) => error.message,
          'message',
          contains('HTTPS'),
        )),
      );
    });

    test('the explicit test-only define permits an isolated local smoke test', () {
      const url = 'http://10.0.2.2:8000/api/v1';
      expect(
        resolveApiBaseUrl(
          isRelease: true,
          definedUrl: url,
          allowInsecureForTests: true,
        ),
        url,
      );
    });

    test('non-http schemes and URLs without a host are rejected', () {
      expect(
        () => resolveApiBaseUrl(isRelease: false, definedUrl: 'ftp://example.invalid/api'),
        throwsA(isA<StateError>()),
      );
      expect(
        () => resolveApiBaseUrl(isRelease: true, definedUrl: 'https:///api/v1'),
        throwsA(isA<StateError>()),
      );
    });
  });
}
