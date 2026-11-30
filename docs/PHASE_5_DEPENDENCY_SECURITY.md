# Phase 5 Dependency Security — AliAuction.ca

**Status:** AUDITS PASS AFTER TARGETED DEV-TOOLING FIX / OWNER REVIEW OF CHANGE REQUIRED.  
**Launch effect:** Dependency security is not a launch authorization. Production dependency audits are clean; the one local change was dev-only and must be reviewed in the eventual release record.

---

## 1. Final audit evidence

| Command | Exit | Observed result |
|---|---:|---|
| `composer show --direct` (backend) | 0 | Laravel 13.43.0, Sanctum 4.5.0, PHPUnit 12.5.45, Pint 1.32.3, Boost 2.10.4, and other direct packages listed; no Stripe SDK dependency. |
| `composer audit --locked` (backend) | 0 | `No security vulnerability advisories found.` |
| `npm ls --depth=0` (frontend) | 0 | React 19.3.1, Vite 8.3.8, TypeScript 5.9.3, Vitest 4.1.12, Oxlint 1.94.0, and other direct packages listed. |
| `npm audit --omit=dev` (frontend) | 0 | `found 0 vulnerabilities`. |
| `npm audit --audit-level=low` (frontend, full tree) | 0 | `found 0 vulnerabilities`. |
| `flutter pub deps --style=compact` (mobile) | 0 | Flutter 3.50.1 / Dart 3.14.0; direct deps include `flutter_secure_storage 11.2.0`, `http 1.6.0`, `provider 6.1.5+1`, `shared_preferences 2.5.6`, `intl 0.20.3`, `material_ui 1.11.1`; dev deps `flutter_lints 5.0.0`, `flutter_test`. |
| `bash .github/scripts/scan-secrets.sh` | 0 | `No obvious secrets found.` |

No automatic Pub advisory scanner is configured in this workspace. Mobile dependency review is manual and must be repeated at release time.

---

## 2. Original dev-only advisories and triage

Before the Stage 1 correction, `npm audit --json` exited 1 and reported 3 dev-only advisories:

| Advisory | Package | Severity | Finding |
|---|---|---|---|
| `GHSA-82fw-gwwq-j7x9` | `@vitest/mocker` | moderate | Path traversal / arbitrary file read via redirect mock URL. |
| `GHSA-qxg6-89mg-rqv8` | `@vitest/mocker` / Vitest | moderate | Code injection via unauthenticated manual mock registration URL. |
| `GHSA-5gmw-xhrv-c9v3` | `tinypool` | critical | Prototype pollution gadget in worker options leading to RCE. |
| `GHSA-85c8-ppgw-ccpr` | `tinypool` | critical | Prototype pollution gadget to RCE in `run()` options. |

npm reported the aggregate as 3 vulnerable packages: `@vitest/mocker`, `tinypool` and `vitest`. Production audit was already clean throughout.

`npm view` checks showed:

- `vitest@4.1.12` supports Node `^20 || ^22 || >=24` and no longer depends on `tinypool`;
- `vitest@5.1.1` requires Node `^22.12 || >=24 || >=26`;
- installed Node was 22.23.5 and installed Vite was 8.3.x, compatible with Vitest 4.1.12.

A minimal targeted upgrade was chosen instead of the npm-suggested Vitest 5 major upgrade.

---

## 3. Local change made

| File | Change |
|---|---|
| `frontend/package.json` | Added `@testing-library/dom@^10.4.2`; changed `vitest` from `^3.2.7` to `^4.1.12`. |
| `frontend/package-lock.json` | Regenerated root dev-dependency entries; lockfile version remained 3. |

An initial plain `npm install` after a manual version edit failed with an npm resolver error (`Cannot read properties of null (reading 'edgesOut')`, exit 1). Targeted `npm install --save-dev vitest@4.1.12 --no-audit --no-fund --legacy-peer-deps` and then `npm install --save-dev @testing-library/dom@^10.4.2 --no-audit --no-fund` succeeded. The `@testing-library/dom` add was required because Vitest 4's `@testing-library/react@16.3.3` peer dependency was no longer resolved transitively; typecheck had failed before it was added.

Verification after the change:

| Command | Exit | Result |
|---|---:|---|
| `npm run typecheck` | 0 | Clean. |
| `npm run lint` | 0 | Clean. |
| `npm run test -- --run` | 0 | 22 files / 57 tests passed. |
| `npm run build` | 0 | Build succeeded. |
| `npm audit --omit=dev` | 0 | 0 vulnerabilities. |
| `npm audit --audit-level=high` | 0 | 0 vulnerabilities. |
| `npm audit --audit-level=low` | 0 | 0 vulnerabilities. |

No production dependency, framework version, application source, environment template or business rule was changed. No blind or broad upgrade was performed.

---

## 4. Automation and policy

- `.github/dependabot.yml` schedules weekly Composer, npm and GitHub Actions update PRs. It does not configure Flutter/Pub auto-updates.
- CI runs blocking `composer audit --locked` and `npm audit --omit=dev`.
- CI still treats the full npm audit as non-blocking by design and prints an informational summary. Now that the full tree is clean, the owner may choose to make it blocking; CI policy was not changed in Phase 5.
- CI has no registry push, deploy job or secret use.
- Secret scan is static only; provider-managed secret scanning remains a separate owner requirement.

---

## 5. Residual risks and decisions

| Risk / decision | Status |
|---|---|
| Owner review/approval of dev dependency change | PENDING / REQUIRED IN RELEASE RECORD |
| Make full npm audit blocking in CI | RECOMMENDED, NOT CHANGED |
| Add Flutter/Pub advisory scanning | RECOMMENDED, NOT IMPLEMENTED |
| Periodic manual dependency review cadence | NOT APPROVED |
| Penetration test | NOT EXECUTED (D-43) |
| Provider secret rotation policy | NOT PROVIDED |

---

## 6. Verdict

**Dependency security verdict: PASS for current local audits with PENDING owner review of the dev-only change.** This does not close legal, provider, penetration-test or launch gates.
