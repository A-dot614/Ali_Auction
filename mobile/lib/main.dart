import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import 'app.dart';
import 'core/storage/token_store.dart';
import 'core/utils/api_config.dart';

/// No endpoint is hardcoded for release: supply an approved URL with
/// `--dart-define=API_BASE_URL=https://<approved-host>/api/v1`.
const String _definedApiBaseUrl = String.fromEnvironment(apiBaseUrlDefine);

/// Isolated local release smoke tests only. Never use for distribution.
const bool _allowInsecureForTests =
    bool.fromEnvironment(allowInsecureApiForTestsDefine, defaultValue: false);

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final apiBaseUrl = resolveApiBaseUrl(
    isRelease: kReleaseMode,
    definedUrl: _definedApiBaseUrl,
    allowInsecureForTests: _allowInsecureForTests,
  );

  final tokenStore = SecureTokenStore();

  runApp(AliAuctionApp(apiBaseUrl: apiBaseUrl, tokenStore: tokenStore));
}
