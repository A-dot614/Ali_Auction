// Build-time API configuration.
//
// There is deliberately no production URL default: a release build must be
// given an approved endpoint explicitly. The debug fallback is a local
// emulator address and can never reach a public service.

/// Android's host loopback address from inside the emulator.
const String debugApiBaseUrl = 'http://10.0.2.2:8000/api/v1';

const String apiBaseUrlDefine = 'API_BASE_URL';

/// Test-only escape hatch for isolated local release smoke tests.
const String allowInsecureApiForTestsDefine = 'ALLOW_INSECURE_API_FOR_TESTS';

/// Resolves the API base URL without touching Flutter bindings, so the release
/// guard can be covered by a focused unit test.
String resolveApiBaseUrl({
  required bool isRelease,
  required String definedUrl,
  bool allowInsecureForTests = false,
  String debugFallback = debugApiBaseUrl,
}) {
  final url = definedUrl.trim();

  if (url.isEmpty) {
    if (isRelease) {
      throw StateError(
        'Release builds require --dart-define=$apiBaseUrlDefine=<https API URL>. '
        'No production endpoint is bundled with the app.',
      );
    }
    return debugFallback;
  }

  final uri = Uri.tryParse(url);
  if (uri == null ||
      !uri.hasScheme ||
      uri.host.isEmpty ||
      (uri.scheme != 'http' && uri.scheme != 'https')) {
    throw StateError('$apiBaseUrlDefine must be an absolute http or https URL.');
  }

  if (isRelease && uri.scheme != 'https' && !allowInsecureForTests) {
    throw StateError(
      'Release builds require an HTTPS $apiBaseUrlDefine. '
      'Set --dart-define=$allowInsecureApiForTestsDefine=true only for an '
      'isolated local smoke test.',
    );
  }

  return url;
}
