import 'package:flutter/foundation.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/storage/token_store.dart';

class AuthProvider extends ChangeNotifier {
  final Endpoints endpoints;
  final TokenStore tokenStore;

  AuthProvider({required this.endpoints, required this.tokenStore});

  User? _user;
  bool _isLoading = true;
  String? _error;
  MfaChallenge? _mfaChallenge;
  bool _sessionExpired = false;

  User? get user => _user;
  bool get isAuthenticated => _user != null;
  bool get isLoading => _isLoading;
  String? get error => _error;
  MfaChallenge? get mfaChallenge => _mfaChallenge;
  bool get sessionExpired => _sessionExpired;

  Future<void> bootstrap() async {
    final token = await tokenStore.read();

    if (token == null || token.isEmpty) {
      _isLoading = false;
      notifyListeners();
      return;
    }

    try {
      _user = await endpoints.me();
      _error = null;
    } on ApiException catch (error) {
      if (error.isTransient) {
        // A network failure or 5xx is not proof that the token is invalid.
        // Keep it so the user is not logged out on a flaky connection.
        _error = 'Unable to reach the server. Your session was kept.';
      } else {
        await tokenStore.clear();
        _user = null;
        _error = error.message;
      }
    } catch (error) {
      debugPrint('Auth bootstrap failed: $error');
      _error = 'Unable to restore your session. Please retry.';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> _applyLoginResult(Map<String, dynamic> result) async {
    if (result['mfa_required'] == true) {
      // Stop before storing a token: the server has not issued one yet.
      _mfaChallenge = MfaChallenge(
        challengeToken: result['challenge_token'] as String? ?? '',
        message: result['mfa_message'] as String? ?? '',
      );
      _error = null;
      return false;
    }

    await tokenStore.save(result['token'] as String);
    _user = result['user'] as User;
    _mfaChallenge = null;
    return true;
  }

  Future<bool> login(String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      return await _applyLoginResult(await endpoints.login(email, password));
    } on ApiException catch (error) {
      _error = error.message;
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Completes a login that the server paused for a second factor. The server
  /// decides whether the code is valid; no MFA policy is enforced locally.
  Future<bool> submitMfaChallenge({String? code, String? recoveryCode}) async {
    final challenge = _mfaChallenge;
    if (challenge == null || !challenge.isValid) {
      _error = 'The verification session expired. Please log in again.';
      notifyListeners();
      return false;
    }

    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      return await _applyLoginResult(
        await endpoints.verifyMfa(
          challengeToken: challenge.challengeToken,
          code: code,
          recoveryCode: recoveryCode,
        ),
      );
    } on ApiException catch (error) {
      _error = error.message;
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void cancelMfaChallenge() {
    _mfaChallenge = null;
    _error = null;
    notifyListeners();
  }

  Future<bool> register(String name, String email, String password) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      return await _applyLoginResult(
        await endpoints.register(name, email, password),
      );
    } on ApiException catch (error) {
      _error = error.message;
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Invoked by ApiClient on a 401. A transient failure never reaches here.
  Future<void> handleUnauthorized() async {
    final hadSession = _user != null || (await tokenStore.read()) != null;
    await tokenStore.clear();
    _user = null;
    if (hadSession) {
      _sessionExpired = true;
      _error = 'Your session expired. Please log in again.';
      notifyListeners();
    }
  }

  void clearSessionExpired() {
    if (_sessionExpired) {
      _sessionExpired = false;
      notifyListeners();
    }
  }

  /// Applies a successful PATCH /me result to the in-memory user so profile
  /// screens and role-aware menus update without a cold start.
  Future<bool> updateProfile(Map<String, dynamic> values) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _user = await endpoints.updateProfile(values);
      return true;
    } on ApiException catch (error) {
      _error = error.message;
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> refresh() async {
    try {
      _user = await endpoints.me();
      notifyListeners();
    } on ApiException catch (error) {
      debugPrint('Could not refresh profile: ${error.message}');
    }
  }

  Future<void> logout() async {
    try {
      await endpoints.logout();
    } on ApiException {
      // Always clear the local session, even when the API call fails.
    } finally {
      await tokenStore.clear();
      _user = null;
      notifyListeners();
    }
  }

  void clearError() {
    _error = null;
    notifyListeners();
  }
}
