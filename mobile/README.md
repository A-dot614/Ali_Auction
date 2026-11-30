# AliAuction Flutter Client

Companion mobile client for the AliAuction.ca Laravel `/api/v1` backend. This directory contains the Android and iOS Flutter projects.

## Development

```bash
cd /home/bilal/development/ALI_Auction/mobile
flutter pub get
flutter analyze
flutter test

# Android emulator / local API
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api/v1
```

Use `flutter run --dart-define=API_BASE_URL=http://<lan-address>:8000/api/v1` for a physical device on the same network.

## API configuration

- Debug builds have a local emulator fallback only.
- Release builds require an explicit `API_BASE_URL` and HTTPS.
- No production API URL is bundled with the source.
- `--dart-define=ALLOW_INSECURE_API_FOR_TESTS=true` is a test-only escape hatch for isolated local smoke tests; never use it for a distributable build.

## Verification

```bash
flutter analyze
flutter test
flutter build apk --release --dart-define=API_BASE_URL=https://api.example.test/api/v1
```

`api.example.test` is a non-production placeholder. The existing debug/internal APK is not a customer-facing release artifact.

## Release

An approved store build requires:

1. Owner-supplied production HTTPS API URL.
2. Android signing keystore and iOS signing assets with secure custody.
3. Approved version name and build number.
4. Changelog and SHA-256 of the final artifact.
5. Owner authorization for any store upload or distribution.

See [`docs/PHASE_4_MOBILE_RELEASE.md`](../docs/PHASE_4_MOBILE_RELEASE.md) for the full release gate.

## Functional notes

- Bearer tokens use `flutter_secure_storage`.
- Email verification/resend, password reset, MFA challenge and MFA settings screens are client-side flows backed by the Laravel API.
- 401 responses from protected calls clear local session state; public auth failures do not.
- Seller routes are guarded client-side; the server remains authoritative.
- Photo-backed listing creation remains web-only. Mobile seller screens are read-oriented plus manual fulfilment.
- Countdowns use isolated widgets and thumbnails use bounded decode sizes.
