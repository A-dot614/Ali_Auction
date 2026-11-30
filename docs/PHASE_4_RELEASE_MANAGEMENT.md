# Phase 4 Release Management — AliAuction.ca

**Status:** CHECKLIST PREPARED / NO RELEASE EXECUTED.  
**Authorization boundary:** no Git initialization, commit, tag, push, registry push, deployment, DNS change or store publication may occur without explicit owner authorization.

---

## 1. Current state

- The workspace is not a Git repository.
- No commit, tag, branch, push or release artifact identity was created.
- CI is verification-only; it has no deploy job and no registry push.
- The unsigned mobile APK produced in CI is a smoke-test artifact, not a release.
- No production environment was deployed or modified.

---

## 2. Release identity prerequisites

Once the owner authorizes release control, the release record must contain:

| Field | Requirement |
|---|---|
| Version | Semantic version approved by owner. |
| Source identity | Commit/tag or immutable artifact digest once Git/release tooling is authorized. |
| Date/time | Release timestamp and timezone. |
| Operator | Named person performing release. |
| Approvals | Security, payments/finance, legal, operations and product owner as applicable. |
| Evidence link | Final Phase 4 test report and readiness matrix. |
| Changes | Changelog and migration list. |
| Rollback | Previous artifact and database restore procedure. |
| Checksums | SHA-256 for distributable artifacts/backups involved. |

---

## 3. Pre-release checklist

- [ ] Final automated suite passes; exact commands/results recorded.
- [ ] Pint, typecheck, lint, analyze and shell syntax checks pass.
- [ ] Composer and production npm audits pass; full npm audit deviations triaged.
- [ ] Dev/prod/staging Compose configs validate with dummy or approved env values.
- [ ] Secret scan passes and provider-managed scanning reviewed.
- [ ] Migrations reviewed; no destructive migration in the release job.
- [ ] Payment reconciliation command reviewed and run in the target environment.
- [ ] Backup completed, checksum verified and off-host copy confirmed.
- [ ] Staging restore drill complete.
- [ ] Monitoring destination and one test alert verified.
- [ ] Trusted proxy CIDRs supplied and effective values verified.
- [ ] TLS/DNS/hosting configured by owner.
- [ ] Mail provider configured and verified if invitations/notifications are used.
- [ ] Legal/privacy policies approved.
- [ ] Business gates remain off unless explicitly approved.
- [ ] Mobile API URL and signing configured if a mobile artifact is included.

---

## 4. Deployment pattern

Deployment commands remain manual and environment-specific. The operator must use the owner-supplied environment file and approved artifact. No command in this Phase 4 documentation deploys or publishes anything.

Rollback must preserve data:

1. Stop/drain traffic at the approved proxy if available.
2. Redeploy the previous approved artifact.
3. Restore the database only if the release changed schema/data and rollback requires it.
4. Run `php artisan payments:reconcile`.
5. Verify health, logs and alerts.
6. Record outcome and owner decision.

Never use `docker compose down -v` as rollback.

---

## 5. Conclusion

Release mechanics are documented, but no release identity exists until the owner authorizes Git/tagging and an environment. The workspace remains an uncommitted, non-deployed implementation.
