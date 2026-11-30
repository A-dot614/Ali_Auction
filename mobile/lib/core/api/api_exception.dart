class ApiException implements Exception {
  const ApiException({
    required this.code,
    required this.message,
    required this.statusCode,
    this.details,
  });

  final String code;
  final String message;
  final int statusCode;
  final Map<String, dynamic>? details;

  /// Network failures and server-side errors are transient: a stored token
  /// must not be discarded because the server could not be reached.
  bool get isTransient => code == 'NETWORK_ERROR' || statusCode >= 500;

  @override
  String toString() => message;
}
