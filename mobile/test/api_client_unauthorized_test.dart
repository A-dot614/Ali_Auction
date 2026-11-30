import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;

import 'package:aliauction_mobile/core/api/api_client.dart';
import 'package:aliauction_mobile/core/api/api_exception.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';

import 'support/fakes.dart';

ApiClient _client({
  required FakeHttp httpClient,
  required TokenStore store,
  Future<void> Function()? onUnauthorized,
}) =>
    ApiClient(
      baseUrl: 'https://api.example.test/api/v1',
      tokenStore: store,
      httpClient: httpClient,
      onUnauthorized: onUnauthorized,
    );

void main() {
  test('401 invokes onUnauthorized once and still surfaces the API error', () async {
    final store = InMemoryTokenStore();
    await store.save('stale-token');
    var calls = 0;
    final client = _client(
      httpClient: FakeHttp((_, __) async => jsonResponse(401, {
            'error': {'code': 'UNAUTHENTICATED', 'message': 'Session expired.'},
          })),
      store: store,
      onUnauthorized: () async {
        calls++;
        await store.clear();
      },
    );

    expect(
      () => client.get('/me'),
      throwsA(
        isA<ApiException>()
            .having((error) => error.statusCode, 'statusCode', 401)
            .having((error) => error.code, 'code', 'UNAUTHENTICATED'),
      ),
    );
    await Future<void>.delayed(Duration.zero);
    expect(calls, 1);
    expect(await store.read(), isNull);
  });

  test('401 from public auth endpoints keeps an existing session', () async {
    final store = InMemoryTokenStore();
    await store.save('token-123');
    var calls = 0;

    for (final path in <String>[
      '/auth/login',
      '/auth/verify-email/7/hash?expires=1&signature=abc',
    ]) {
      final client = _client(
        httpClient: FakeHttp((_, __) async => jsonResponse(401, {
              'error': {'code': 'UNAUTHENTICATED', 'message': 'Invalid link.'},
            })),
        store: store,
        onUnauthorized: () async => calls++,
      );
      await expectLater(
        client.post(path),
        throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 401)),
      );
    }

    expect(calls, 0);
    expect(await store.read(), 'token-123');
  });

  test('transient network failures and 5xx do not invoke the callback', () async {
    final store = InMemoryTokenStore();
    await store.save('token-123');
    var calls = 0;
    final network = _client(
      httpClient: FakeHttp((_, __) async => throw http.ClientException('offline')),
      store: store,
      onUnauthorized: () async => calls++,
    );
    final server = _client(
      httpClient: FakeHttp((_, __) async => jsonResponse(503, {
            'error': {'code': 'UNAVAILABLE', 'message': 'Try later.'},
          })),
      store: store,
      onUnauthorized: () async => calls++,
    );

    await expectLater(
      network.get('/me'),
      throwsA(isA<ApiException>().having((e) => e.isTransient, 'isTransient', isTrue)),
    );
    await expectLater(
      server.get('/me'),
      throwsA(isA<ApiException>().having((e) => e.statusCode, 'statusCode', 503)),
    );

    expect(calls, 0);
    expect(await store.read(), 'token-123');
  });

  test('a throwing callback does not mask the original 401 error', () async {
    final client = _client(
      httpClient: FakeHttp((_, __) async => jsonResponse(401, {
            'error': {'code': 'UNAUTHENTICATED', 'message': 'Session expired.'},
          })),
      store: InMemoryTokenStore(),
      onUnauthorized: () async => throw StateError('callback failed'),
    );

    expect(
      () => client.get('/me'),
      throwsA(isA<ApiException>().having((e) => e.code, 'code', 'UNAUTHENTICATED')),
    );
  });
}
