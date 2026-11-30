# Phase 5 Email Validation — AliAuction.ca

**Status:** LOCAL QUEUE/SAFETY VALIDATION PASS / DELIVERY VALIDATION BLOCKED.  
**Launch effect:** Email delivery is **NOT VALIDATED** for internal beta, invited beta or production. No external email, invitation or verification message was sent.

---

## 1. Configuration observed

Run from `backend`:

| Command | Exit | Observed result |
|---|---:|---|
| `php artisan config:show mail.default` | 0 | `log` |

`config/mail.php` defaults to the `log` mailer. `.env.production.example` declares `MAIL_MAILER=smtp` but leaves host, username, password and sender address as placeholders. `.env.staging.example` defaults to `log`.

A log mailer is a safe local sink. It is **not** evidence of transport, inbox placement, bounce handling, SPF/DKIM/DMARC, template rendering or provider reputation.

---

## 2. Current implementation

- Notifications are queued through `App\Jobs\SendNotification` (`ShouldQueue`, 3 tries, backoff 10/30 seconds).
- The job logs only `notification_id` and `type` when `mail.default === 'log'` or the app is in the `testing` environment. It does not log the recipient or signed verification URL.
- For a real mailer, the job sends plain text via `Mail::raw()` using the notification title and body. There are no dedicated Mailable classes or provider-specific templates in the workspace.
- Verification URLs are stored in `notifications.data`, not in the body; the local log path does not expose the signature.
- After-commit outbox dispatch and weekly `queue:prune-failed --hours=168` are scheduled.
- Notification preferences endpoints exist and are covered by tests.

Plain-text delivery is sufficient for functional local checks but is not approved production copy. Template, branding, accessibility, language and consent language remain owner/legal decisions (D-29, D-34, IN-29/IN-30).

---

## 3. Local automated evidence

| Command | Exit | Observed result |
|---|---:|---|
| `php artisan test --compact tests/Feature/NotificationSafetyTest.php tests/Feature/NotificationPreferencesTest.php` | 0 | 11 tests / 43 assertions passed. |
| Full backend suite `php artisan test --compact` | 0 | 163 tests / 664 assertions passed. |
| `php artisan schedule:list \| tail -14` | 0 | Queue pruning and outbox scheduling present. |

Verified local behaviors include:

- verification URL is stored in notification data rather than the body;
- log-mailer notification records contain no recipient or verification URL;
- outbox logs contain no event payload;
- sensitive foreign keys cannot be mass-assigned;
- failed jobs are pruned weekly;
- notification preference behavior is covered by the preferences feature tests.

No external transport was invoked by these tests.

---

## 4. Delivery validation that remains

| Gate | Required owner input/evidence | Current status |
|---|---|---|
| Mail provider and mode | D-29 / IN-29 | NOT PROVIDED |
| Approved sending domain, sender and reply-to | D-29 / IN-29 | NOT PROVIDED |
| Secret-store references, not values | IN-29 | NOT PROVIDED |
| Approved templates/copy for verification, reset, outbid, winner, payment and refund notices | IN-30 | NOT PROVIDED |
| Controlled recipient list and test mailbox | IN-30 / IN-46 | NOT PROVIDED |
| SPF, DKIM and DMARC verification | IN-29 | NOT EXECUTED |
| Bounce/complaint handling and owner | IN-30 | NOT PROVIDED |
| Duplicate-notification matrix | Owner approval | NOT APPROVED |
| External invitation send | IN-46 | NOT AUTHORIZED |

---

## 5. Required future validation procedure (not executed)

When the owner provides the inputs above, an authorized operator must:

1. Configure the provider in an isolated environment using secret-store references only.
2. Send each notification type to named controlled synthetic recipients.
3. Verify subject/body, deep links, unsubscribe/preference links and mobile/desktop rendering.
4. Verify SPF/DKIM/DMARC pass results from the provider.
5. Trigger and record a hard bounce and a complaint through controlled test addresses.
6. Confirm queue retry/backoff, failed-job redaction and outbox idempotency.
7. Record delivery evidence without printing recipient addresses, tokens or message bodies in shared docs.

---

## 6. Verdict

**Email validation verdict: BLOCKED for launch.** Local notification safety passes, but no real provider, sender, template, bounce handling or controlled delivery test exists. Do not send beta invitations or produce delivery claims until the procedure above is completed and recorded.
