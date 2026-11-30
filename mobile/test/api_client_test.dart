import 'dart:async';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;

import 'package:aliauction_mobile/core/api/api_client.dart';
import 'package:aliauction_mobile/core/api/api_exception.dart';
import 'package:aliauction_mobile/core/storage/token_store.dart';

import 'support/fakes.dart';

void main() {
  test('GET decodes a successful JSON envelope and sends the bearer token', () async {
    final captured = FakeHttp((_, __) async => jsonResponse(200, {
          'data': {'ok': true},
          'meta': const {},
        }));
    final store = InMemoryTokenStore();
    await store.save('token-123');
    final api = ApiClient(
      baseUrl: 'https://api.example.test/api/v1',
      tokenStore: store,
      httpClient: captured,
    );

    final result = await api.get('/me') as Map<String, dynamic>;

    expect(result['data']['ok'], isTrue);
    expect(captured.last.method, 'GET');
    expect(captured.last.url, endsWith('/api/v1/me'));
    expect(captured.last.headers['Authorization'], 'Bearer token-123');
  });

  test('wraps SocketException as a transient NETWORK_ERROR', () async {
    final api = apiClientWith((_, __) async => throw const SocketException('offline'));

    expect(
      () => api.get('/me'),
      throwsA(
        isA<ApiException>()
            .having((e) => e.code, 'code', 'NETWORK_ERROR')
            .having((e) => e.isTransient, 'isTransient', isTrue)
            .having((e) => e.statusCode, 'statusCode', -1),
      ),
    );
  });

  test('wraps TimeoutException as a transient NETWORK_ERROR', () async {
    final api = apiClientWith(
      (_, __) async => throw TimeoutException('too slow', const Duration(seconds: 15)),
    );

    expect(
      () => api.get('/auctions'),
      throwsA(
        isA<ApiException>().having((e) => e.code, 'code', 'NETWORK_ERROR'),
      ),
    );
  });

  test('wraps a malformed JSON body as NETWORK_ERROR', () async {
    final api = apiClientWith(
      (_, __) async => http.Response('<html>not json</html>', 200),
    );

    expect(
      () => api.get('/auctions'),
      throwsA(
        isA<ApiException>()
            .having((e) => e.code, 'code', 'NETWORK_ERROR')
            .having((e) => e.message, 'message', contains('invalid response')),
      ),
    );
  });

  test('maps API error envelopes to ApiException with code and details', () async {
    final api = apiClientWith((_, __) async => jsonResponse(422, {
          'error': {
            'code': 'VALIDATION_ERROR',
            'message': 'Invalid profile update.',
            'details': {'field': 'name'},
          },
        }));

    expect(
      () => api.patch('/me', {'name': ''}),
      throwsA(
        isA<ApiException>()
            .having((e) => e.code, 'code', 'VALIDATION_ERROR')
            .having((e) => e.message, 'message', 'Invalid profile update.')
            .having((e) => e.statusCode, 'statusCode', 422)
            .having((e) => e.details?['field'], 'details', 'name'),
      ),
    );
  });

  test('POST serialises the idempotency key into the JSON body', () async {
    final captured = FakeHttp((_, __) async => jsonResponse(200, {'data': {'id': 9}}));
    final api = ApiClient(
      baseUrl: 'https://api.example.test/api/v1',
      tokenStore: InMemoryTokenStore(),
      httpClient: captured,
    );

    await api.post('/orders/9/checkout', {'idempotency_key': 'fixed-key'});

    expect(captured.last.method, 'POST');
    expect(captured.last.body, contains('fixed-key'));
  });
}
