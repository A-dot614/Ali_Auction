import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

import '../storage/token_store.dart';
import 'api_exception.dart';

/// Auth-entry calls may legitimately return 401 (bad credentials, stale
/// challenge). They must not erase an unrelated signed-in session.
const Set<String> _publicAuthPaths = <String>{
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/mfa/verify',
};

bool _isPublicAuthPath(String path) {
  final clean = path.split('?').first;
  return _publicAuthPaths.contains(clean) ||
      clean.startsWith('/auth/verify-email/');
}

class ApiClient {
  final String baseUrl;
  final TokenStore tokenStore;
  final http.Client _http;

  /// Called once for a 401 from a protected call so the app can drop the
  /// stored session. Public auth-entry endpoints, transient network errors and
  /// 5xx responses never trigger it.
  final Future<void> Function()? onUnauthorized;

  ApiClient({
    required this.baseUrl,
    required this.tokenStore,
    http.Client? httpClient,
    this.onUnauthorized,
  }) : _http = httpClient ?? http.Client();

  Future<Map<String, String>> _headers() async {
    final token = await tokenStore.read();

    return {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
    };
  }

  Future<dynamic> get(String path) => _request('GET', path);

  Future<dynamic> post(String path, [Object? body]) => _request('POST', path, body: body);

  Future<dynamic> put(String path, [Object? body]) => _request('PUT', path, body: body);

  Future<dynamic> patch(String path, [Object? body]) => _request('PATCH', path, body: body);

  Future<dynamic> delete(String path) => _request('DELETE', path);

  Future<dynamic> _request(
    String method,
    String path, {
    Object? body,
  }) async {
    final uri = Uri.parse('$baseUrl$path');
    final headers = await _headers();
    final http.Response response;

    try {
      response = await _http
          .send(
            http.Request(method, uri)
              ..headers.addAll(headers)
              ..body = body == null ? '' : jsonEncode(body),
          )
          .then(http.Response.fromStream)
          .timeout(const Duration(seconds: 15));
    } on SocketException catch (error) {
      throw ApiException(
        code: 'NETWORK_ERROR',
        message: 'No network connection. Please check your connection and try again.',
        statusCode: -1,
        details: {'reason': error.message},
      );
    } on TimeoutException catch (error) {
      throw ApiException(
        code: 'NETWORK_ERROR',
        message: 'The server took too long to respond. Please try again.',
        statusCode: -1,
        details: {'reason': error.message ?? 'timeout'},
      );
    } on http.ClientException catch (error) {
      // dart:http wraps low-level socket failures in ClientException.
      throw ApiException(
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the server. Please try again.',
        statusCode: -1,
        details: {'reason': error.message},
      );
    }

    final dynamic decoded;

    try {
      decoded = response.body.isEmpty ? null : jsonDecode(response.body);
    } on FormatException {
      throw const ApiException(
        code: 'NETWORK_ERROR',
        message: 'The server returned an invalid response.',
        statusCode: -1,
      );
    }

    if (response.statusCode >= 200 && response.statusCode < 300) {
      return decoded;
    }

    final error = decoded is Map && decoded['error'] is Map
        ? Map<String, dynamic>.from(decoded['error'] as Map)
        : <String, dynamic>{};

    if (response.statusCode == 401 && !_isPublicAuthPath(path)) {
      try {
        await onUnauthorized?.call();
      } catch (_) {
        // Clearing local state must never replace the server's error.
      }
    }

    throw ApiException(
      code: error['code'] as String? ?? 'HTTP_ERROR',
      message: error['message'] as String? ?? 'Request failed (${response.statusCode}).',
      statusCode: response.statusCode,
      details: error['details'] is Map ? Map<String, dynamic>.from(error['details'] as Map) : null,
    );
  }
}
