# Phase 4 Mobile Release Readiness — AliAuction.ca

**Status:** SOURCE AND TESTS READY FOR INTERNAL SMOKE USE / NOT DISTRIBUTABLE.  
**Blockers:** approved production API URL, release signing, versioning policy and artifact approval.

---

## 1. Implemented client work

- Removed hardcoded unapproved API domains from app source.
- `API_BASE_URL` is required for release builds; there is no public production default.
- Debug builds fall back only to Android emulator loopback (`http://10.0.2.2:8000/api/v1`).
- Release builds require HTTPS unless an explicit test-only insecure define is supplied.
- Added email verification/resend, password reset, MFA challenge, MFA settings and recovery-code screens.
- Added 401 callback handling that clears session state only for protected API calls.
- Added a seller route guard.
- Added live-region status messages, 48px theme-level touch targets and isolated countdown widgets.
- Added thumbnail decode sizing and logout state reset in `finally`.
- Added focused tests for API config, unauthorized handling, auth state, verification/MFA endpoints, seller guard and accessibility semantics.

MFA remains server-authoritative. The mobile app does not create local MFA policy or log codes/tokens.

---

## 2. Build and test commands

```bash
cd /home/bilal/development/ALI_Auction/mobile
flutter pub get
flutter analyze
flutter test

# Internal smoke build only — placeholder URL, not customer-facing
flutter build apk --release \
  --dart-define=API_BASE_URL=https://api.example.test/api/v1

# Approved release build must use the owner-supplied URL instead
flutter build appbundle --release \
  --dart-define=API_BASE_URL=<owner-approved-https-api-url>
```

No store publication or external distribution was performed.

---

## 3. Release gates

| Gate | Status | Required action |
|---|---|---|
| Production API URL | BLOCKED | Owner supplies canonical HTTPS URL. |
| Android signing | BLOCKED | Owner supplies keystore/certificate and secure custody. |
| iOS signing | BLOCKED | Apple signing assets and account required. |
| Version/code policy | OWNER APPROVAL REQUIRED | Approve version name, build number and changelog. |
| Artifact checksum | PARTIAL | Record SHA-256 for each approved artifact. |
| Deep links | PARTIAL | Verification screen accepts route arguments/manual details; native app links are not configured. |
| Accessibility | PARTIAL | Automated semantics tests pass; manual screen-reader/device review still required. |
| Photo-backed listing creation | NOT SUPPORTED | Web remains the supported path; no unapproved image-picker dependency added. |
| Store release | NOT AUTHORIZED | No AAB/APK/iOS archive was published. |

---

## 4. Existing debug artifact

The previously produced APK remains a debug/internal smoke artifact with `https://api.example.test/api/v1`. It must not be treated as a customer-facing release. Replace it with a signed artifact built from the owner-approved API URL.

---

## 5. Conclusion

Mobile source and automated checks are ready for controlled internal exercise, but Android/iOS release readiness is **blocked** on configuration, signing and owner authorization.
