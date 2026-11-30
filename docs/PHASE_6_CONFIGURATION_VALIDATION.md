# Phase 6 Configuration Validation — AliAuction.ca

**Status:** READ-ONLY VALIDATION COMPLETE / CONFIGURATION IS NOT APPROVED.  
**Tool:** `.github/scripts/phase6_config_audit.py` (standard-library Python; no dependencies, no network, no file writes).  
**Inputs:** `.env.example`, `.env.staging.example`, `.env.production.example`.  
**Effect:** A `CONFIGURED` shape does not mean an owner approved the value or that an external service works. Every launch level remains **NO-GO**.

---

## 1. Purpose and safety rules

The auditor checks the shape of configuration templates for three profiles: `local`, `staging` and `production`. It reports key names, status and a generic note only. Values are never printed, including non-secret values, and the auditor never reads provider APIs or sends data externally.

Status meanings:

| Status | Meaning |
|---|---|
| `CONFIGURED` | The value is present, syntactically acceptable and not a known placeholder. This is a shape check only. |
| `MISSING` | The key is required for the selected profile/mode but absent or empty. |
| `INVALID` | The value is present but fails syntax validation for its key. |
| `PLACEHOLDER` | A documentation-only value, unresolved reference, local-only host for a non-local profile, or generic placeholder was detected. |
| `NOT REQUIRED` | The key is unused by the selected profile or by the current conditional mode, such as Stripe keys while `PAYMENT_GATEWAY=unconfigured`. |

The auditor checks 62 launch-relevant keys per profile. It does not check approval status, secret-store availability, provider accounts, DNS, TLS, mail delivery, alert delivery, restore success, load behavior or accessibility. Those remain manual gates.

---

## 2. Commands and exact results

### 2.1 Initial parser defect and correction

The first local run exited 2 with `ERROR: duplicate key at line 33` because `.env.example` intentionally repeats `REDIS_PORT` for host and application sections. The auditor was corrected to accept identical duplicate values and reject only conflicting duplicates. No environment template was changed.

### 2.2 Profile audits after correction

| Command | Exit | Result |
|---|---:|---|
| `python3 .github/scripts/phase6_config_audit.py --env-file .env.example --profile local` | 0 | `CONFIGURED 27, MISSING 3, INVALID 0, PLACEHOLDER 2, NOT REQUIRED 30` |
| `python3 .github/scripts/phase6_config_audit.py --env-file .env.staging.example --profile staging` | 0 | `CONFIGURED 24, MISSING 14, INVALID 0, PLACEHOLDER 6, NOT REQUIRED 18` |
| `python3 .github/scripts/phase6_config_audit.py --env-file .env.production.example --profile production` | 0 | `CONFIGURED 35, MISSING 10, INVALID 0, PLACEHOLDER 6, NOT REQUIRED 11` |
| `python3 .github/scripts/phase6_config_audit.py --env-file .env.production.example --profile production --strict` | 1 | Expected strict-mode failure: the production template still contains missing/placeholder configuration. |
| `grep -Ein 'localhost\|127\\.0\\.0\\.1\|example\\.test\|secret\|password\|base64:\|https?://' /tmp/phase6-config-*.txt` | 0 | Matches were key names and generic notes only; no configuration values were printed by the auditor. |

Every audit completed without contacting a provider or modifying a file. Outputs were written only to `/tmp/phase6-config-*.txt` and folded into this report as summaries.

---

## 3. Local template findings

- `APP_ENV`, `APP_DEBUG`, `APP_URL`, CORS and Sanctum placeholders are appropriate only for local development.
- `DB_PASSWORD` is a documented placeholder; `APP_KEY` is empty and must be generated locally if the stack is used.
- Payment stays fail-closed: `PAYMENT_GATEWAY=unconfigured`; Stripe secrets are `NOT REQUIRED`.
- Feature flags remain disabled or zero-valued. Numeric configuration such as the bid increment is **not** owner approval.
- Local findings are not staging or production evidence.

---

## 4. Staging template findings

- `APP_ENV=staging` and `APP_DEBUG=false` are structurally correct; `APP_URL`, CORS and Stripe onboarding URLs are local placeholders and cannot represent an external staging origin.
- Missing or placeholder-controlled items include `APP_KEY`, database/Redis credentials, exact `TRUSTED_PROXIES` CIDRs, approved sender address, onboarding URLs, backup off-host controls and several business-rule flags absent from the staging template.
- `MAIL_MAILER=log` keeps SMTP keys `NOT REQUIRED`; this is not email-delivery evidence.
- `PAYMENT_GATEWAY=unconfigured` keeps Stripe keys `NOT REQUIRED`; no checkout or payout testing is authorized.
- `DB_SSLMODE=disable` matches the bundled internal PostgreSQL service. An externally managed database requires `DB_SSLMODE=require` and owner-approved certificates.
- `TRUSTED_PROXIES` must be supplied before forwarded IP, rate-limit and audit behavior can be trusted.

---

## 5. Production template findings

- Structurally correct: `APP_ENV=production`, `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`, `PAYMENT_GATEWAY=unconfigured` and `PAYOUT_RELEASE_APPROVED=false`.
- Placeholders remain for `APP_URL`, `MAIL_FROM_ADDRESS`, `CORS_ALLOWED_ORIGINS`, `SANCTUM_STATEFUL_DOMAINS` and Stripe onboarding URLs. None is a deployable domain.
- Missing required values include `APP_KEY`, database/Redis credentials, SMTP host/credentials, `TRUSTED_PROXIES`, `FILESYSTEM_DISK`, backup encryption key and off-host backup target.
- Stripe keys are `NOT REQUIRED` only because the gateway is unconfigured. This does not approve a provider or authorize live mode.
- `PAYOUT_RELEASE_APPROVED=false` being structurally correct does not approve any payout model.
- `DB_SSLMODE=disable` is acceptable only for the bundled PostgreSQL service; external database TLS is an owner decision with certificate custody.

---

## 6. Manual gates the auditor cannot close

| Gate | Why manual | Current state |
|---|---|---|
| Secret-store references | Auditor sees only env-file shape, not whether the secret exists in the target secret store. | NOT PROVIDED |
| Provider accounts and modes | Requires owner approval and provider-side action. | NOT PROVIDED |
| Webhook endpoint and signing secret | Requires owner endpoint, secret custody and a signed delivery test. | NOT PROVEN |
| Mail delivery and DNS authentication | Requires provider, domain, SPF/DKIM/DMARC and controlled recipient test. | NOT PROVEN |
| Monitoring delivery | Alert template destination is `NOT CONFIGURED`; no end-to-end alert test. | NOT PROVEN |
| Hosting, DNS and TLS | No approved origin, certificate owner, proxy CIDRs or deployment operator. | NOT PROVIDED |
| Restore drill | Requires exact isolated target, operator, non-overwrite approval and evidence. | NOT EXECUTED |
| Load/performance | No approved targets, tool, synthetic dataset or isolated authorization. | NOT PROVIDED |
| Accessibility and legal | Require qualified human review. | NOT PROVIDED |

---

## 7. Interpretation rules

1. Never change a `NOT REQUIRED` Stripe or mail key into a real value without the related owner decision and input.
2. Never treat `CONFIGURED` as `APPROVED`; decisions remain PENDING in `PHASE_6_DECISION_REGISTER.md`.
3. Never paste real values into env examples, documentation, chat or tickets. Use secret-store references only.
4. Re-run the auditor after any owner-approved, non-secret configuration change and record command, exit code and summary.
5. `--strict` may be used as a gate after owner inputs are received, but a strict pass still does not authorize launch.

---

## 8. Phase 6 conclusion

The templates are syntactically explained, not operationally ready. Local, staging and production audits completed, and production strict mode correctly failed. Missing secrets, placeholders, unapproved origins, absent proxy CIDRs, unproven providers and manual gates remain. **INTERNAL BETA, INVITED BETA and PRODUCTION remain NO-GO.**
