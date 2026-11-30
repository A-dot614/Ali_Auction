import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Abstraction so callers never depend on a plaintext storage backend.
abstract class TokenStore {
  static const storageKey = 'aliauction.token';

  Future<String?> read();

  Future<void> save(String token);

  Future<void> clear();
}

/// Production token store backed by the Android Keystore / iOS Keychain.
class SecureTokenStore implements TokenStore {
  SecureTokenStore({FlutterSecureStorage? storage})
      : _storage = storage ??
            const FlutterSecureStorage(
              // v11 defaults to AES-GCM data encryption with an RSA-wrapped,
              // hardware-backed key on Android (API 23+).
              aOptions: AndroidOptions(),
              iOptions: IOSOptions(
                accessibility: KeychainAccessibility.first_unlock_this_device,
              ),
            );

  final FlutterSecureStorage _storage;

  @override
  Future<String?> read() => _storage.read(key: TokenStore.storageKey);

  @override
  Future<void> save(String token) =>
      _storage.write(key: TokenStore.storageKey, value: token);

  @override
  Future<void> clear() => _storage.delete(key: TokenStore.storageKey);
}

/// In-memory implementation for widget tests and dry runs.
class InMemoryTokenStore implements TokenStore {
  String? _token;

  @override
  Future<String?> read() async => _token;

  @override
  Future<void> save(String token) async => _token = token;

  @override
  Future<void> clear() async => _token = null;
}
