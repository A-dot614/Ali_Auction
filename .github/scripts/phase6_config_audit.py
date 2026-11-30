#!/usr/bin/env python3
"""Read-only Phase 6 configuration audit for AliAuction env templates.

The script prints key names, statuses and generic notes only. It never prints
configuration values, including non-secret values. It does not modify files or
contact any external service.

Usage:
    python3 .github/scripts/phase6_config_audit.py --env-file .env.staging.example --profile staging
    python3 .github/scripts/phase6_config_audit.py --env-file .env.production.example --profile production --strict

Statuses:
    CONFIGURED    value is present, syntactically acceptable and not a placeholder
    MISSING       required value is absent or empty
    INVALID       value is present but syntactically unacceptable
    PLACEHOLDER   value is a documentation/local placeholder or unresolved reference
    NOT REQUIRED  key is not used by the selected profile/conditional mode
"""

from __future__ import annotations

import argparse
import ipaddress
import re
from collections import Counter
from pathlib import Path
from typing import Callable

PROFILES = ("local", "staging", "production")
STATUSES = ("CONFIGURED", "MISSING", "INVALID", "PLACEHOLDER", "NOT REQUIRED")

PLACEHOLDER_EXACT = {
    "secret",
    "password",
    "changeme",
    "change-me",
    "not-configured",
    "notconfigured",
    "replace-me",
    "replaceme",
    "todo",
    "none",
    "null",
}
PLACEHOLDER_PARTS = (
    "example.test",
    "example.com",
    "placeholder",
    "change-me",
    "changeme",
    "your-",
    "replace-me",
    "not-configured",
    "notconfigured",
    "<",
    ">",
    "${",
)

BOOL_TRUE = {"true", "1", "yes"}
BOOL_FALSE = {"false", "0", "no"}


def parse_env(path: Path) -> dict[str, str]:
    values: dict[str, str] = {}
    for line_number, raw in enumerate(path.read_text().splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].lstrip()
        if "=" not in line:
            raise ValueError(f"malformed assignment at line {line_number}")
        key, value = line.split("=", 1)
        key = key.strip()
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", key):
            raise ValueError(f"invalid key at line {line_number}")
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
            value = value[1:-1]
        if " #" in value:
            value = value.split(" #", 1)[0].rstrip()
        if key in values and values[key] != value:
            raise ValueError(f"conflicting duplicate key at line {line_number}")
        values[key] = value
    return values


def is_placeholder(value: str, key: str, profile: str) -> bool:
    lowered = value.strip().lower()
    if lowered in PLACEHOLDER_EXACT and key not in {"REDIS_PASSWORD", "MAIL_PASSWORD"}:
        return True
    if key == "REDIS_PASSWORD" and lowered == "null":
        return profile in {"staging", "production"}
    if key == "MAIL_PASSWORD" and lowered == "secret":
        return True
    if any(part in lowered for part in PLACEHOLDER_PARTS):
        return True
    if profile != "local" and any(host in lowered for host in ("localhost", "127.0.0.1", "10.0.2.2")):
        return True
    if lowered.startswith("base64:") and len(lowered) <= len("base64:"):
        return True
    return False


def valid_bool(value: str) -> bool:
    return value.lower() in BOOL_TRUE | BOOL_FALSE


def valid_int(value: str, minimum: int | None = None, maximum: int | None = None) -> bool:
    try:
        number = int(value)
    except ValueError:
        return False
    if minimum is not None and number < minimum:
        return False
    if maximum is not None and number > maximum:
        return False
    return True


def valid_url(value: str, profile: str, require_https: bool = False) -> bool:
    match = re.fullmatch(r"(https?)://([^/?#]+)([^?#]*)", value)
    if match is None:
        return False
    scheme, authority, _ = match.groups()
    if require_https and scheme != "https":
        return False
    if authority.startswith("[") and "]" in authority:
        host = authority[1:authority.index("]")]
    else:
        host = authority.rsplit("@", 1)[-1].split(":", 1)[0]
    if not host:
        return False
    if profile == "local":
        return True
    if host in {"localhost", "127.0.0.1", "0.0.0.0", "10.0.2.2"}:
        return False
    return "." in host or host == "db" or host == "redis"


def valid_email(value: str) -> bool:
    return re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value) is not None


def valid_csv_urls(value: str, profile: str, require_https: bool) -> bool:
    parts = [part.strip() for part in value.split(",") if part.strip()]
    return bool(parts) and all(valid_url(part, profile, require_https) for part in parts)


def valid_domains(value: str) -> bool:
    parts = [part.strip() for part in value.split(",") if part.strip()]
    return bool(parts) and all(re.fullmatch(r"[A-Za-z0-9.-]+", part) is not None for part in parts)


def valid_proxy_list(value: str) -> bool:
    parts = [part.strip() for part in value.split(",") if part.strip()]
    if not parts:
        return False
    for part in parts:
        if part == "*" or part == "0.0.0.0/0" or part == "::/0":
            return False
        try:
            if "/" in part:
                ipaddress.ip_network(part, strict=False)
            else:
                ipaddress.ip_address(part)
        except ValueError:
            return False
    return True


def evaluate(
    key: str,
    values: dict[str, str],
    profile: str,
    required: bool,
    validator: Callable[[str], bool] | None = None,
    note: str = "",
) -> tuple[str, str]:
    if key not in values or values[key] == "":
        status = "MISSING" if required else "NOT REQUIRED"
        return status, note or ("required for this profile" if required else "unused in this profile/mode")
    value = values[key]
    if is_placeholder(value, key, profile):
        return "PLACEHOLDER", note or "placeholder or unresolved reference detected"
    if validator is not None and not validator(value):
        return "INVALID", note or "value failed syntax validation"
    return "CONFIGURED", note


def audit(values: dict[str, str], profile: str) -> list[tuple[str, str, str]]:
    rows: list[tuple[str, str, str]] = []
    gateway = values.get("PAYMENT_GATEWAY", "unconfigured").lower()
    mailer = values.get("MAIL_MAILER", "log").lower()
    filesystem = values.get("FILESYSTEM_DISK", "local").lower()
    stripe_active = gateway == "stripe"
    smtp_active = mailer == "smtp"
    s3_active = filesystem == "s3"

    def add(key: str, required: bool, validator: Callable[[str], bool] | None = None, note: str = "") -> None:
        status, detail = evaluate(key, values, profile, required, validator, note)
        rows.append((key, status, detail))

    add("APP_ENV", True, lambda v: v == profile)
    add("APP_KEY", True, lambda v: v.startswith("base64:") and len(v) > len("base64:"))
    add("APP_DEBUG", True, valid_bool, "expected false for staging/production" if profile != "local" else "local default")
    add("APP_URL", True, lambda v: valid_url(v, profile, profile == "production"))
    add("LOG_CHANNEL", True, lambda v: v in {"stack", "stderr"})
    add("LOG_LEVEL", True, lambda v: v in {"debug", "info", "warning", "error", "critical"})

    add("DB_CONNECTION", True, lambda v: v == "pgsql")
    add("DB_HOST", profile != "local", lambda v: bool(v))
    add("DB_PORT", True, lambda v: valid_int(v, 1, 65535))
    add("DB_DATABASE", True, lambda v: bool(v))
    add("DB_USERNAME", True, lambda v: bool(v))
    add("DB_PASSWORD", profile != "local", note="secret name expected in target environment")
    add("DB_SSLMODE", profile != "local", lambda v: v in {"disable", "require"}, "bundled DB uses disable; external DB requires require and owner certs")

    add("REDIS_HOST", True, lambda v: bool(v))
    add("REDIS_PORT", True, lambda v: valid_int(v, 1, 65535))
    add("REDIS_PASSWORD", profile != "local", note="secret name expected in target environment")
    add("QUEUE_CONNECTION", True, lambda v: v == "redis")
    add("CACHE_STORE", True, lambda v: v == "redis")
    add("SESSION_DRIVER", True, lambda v: v == "redis")

    add("MAIL_MAILER", True, lambda v: v in {"log", "smtp", "ses", "postmark", "resend", "array", "failover", "roundrobin"})
    add("MAIL_HOST", smtp_active, lambda v: bool(v))
    add("MAIL_PORT", smtp_active, lambda v: valid_int(v, 1, 65535))
    add("MAIL_USERNAME", smtp_active, note="secret name expected in target environment")
    add("MAIL_PASSWORD", smtp_active, note="secret name expected in target environment")
    add("MAIL_FROM_ADDRESS", True, valid_email)

    add("CORS_ALLOWED_ORIGINS", True, lambda v: valid_csv_urls(v, profile, profile == "production"))
    add("SANCTUM_STATEFUL_DOMAINS", profile != "local", valid_domains)
    add("TRUSTED_PROXIES", profile in {"staging", "production"}, valid_proxy_list, "exact owner CIDRs required; wildcard/catch-all rejected")
    add("SESSION_SECURE_COOKIE", profile != "local", valid_bool, "expected true for production TLS")

    add("PAYMENT_GATEWAY", True, lambda v: v in {"unconfigured", "stripe"}, "unconfigured is a safe disabled state, not approval")
    add("PAYMENT_WEBHOOK_TOLERANCE_SECONDS", stripe_active, lambda v: valid_int(v, 30))
    add("STRIPE_SECRET_KEY", stripe_active, note="secret name expected in target environment")
    add("STRIPE_WEBHOOK_SECRET", stripe_active, note="secret name expected in target environment")
    add("STRIPE_CONNECT_CLIENT_ID", False, note="required only if owner approves a Connect model")
    add("STRIPE_API_BASE", stripe_active, lambda v: valid_url(v, profile, True))
    add("STRIPE_ONBOARDING_RETURN_URL", stripe_active, lambda v: valid_url(v, profile, True))
    add("STRIPE_ONBOARDING_REFRESH_URL", stripe_active, lambda v: valid_url(v, profile, True))
    add("PAYMENT_WEBHOOK_SECRET", False, note="legacy fallback; use provider-specific secret unless explicitly approved")
    add("PAYOUT_RELEASE_APPROVED", True, valid_bool, "must remain false until explicitly approved")

    add("MFA_ENABLED", True, valid_bool, "disabled by default; status is not approval")
    add("MFA_ENFORCED_ROLES", False, note="required only if MFA enforcement is approved")
    add("REQUIRE_VERIFIED_EMAIL_TO_BID", True, valid_bool, "business-rule status is not approval")
    add("PROXY_BIDDING_ENABLED", True, valid_bool, "must remain false until approved")
    add("ANTI_SNIPING_ENABLED", True, valid_bool, "must remain false until approved")
    add("FEE_RULES_APPROVED", True, valid_bool, "must remain false until approved")
    add("AUCTION_BID_INCREMENT_MINOR", True, lambda v: valid_int(v, 1), "numeric value is not owner approval")
    add("BUYER_PREMIUM_BASIS_POINTS", True, lambda v: valid_int(v, 0, 10000))
    add("PLATFORM_COMMISSION_BASIS_POINTS", True, lambda v: valid_int(v, 0, 10000))
    add("ALLOW_DEMO_SEEDING", True, valid_bool, "must remain false outside isolated local testing")

    add("FILESYSTEM_DISK", True, lambda v: v in {"local", "public", "private", "s3"})
    add("AWS_ACCESS_KEY_ID", s3_active, note="secret name expected in target environment")
    add("AWS_SECRET_ACCESS_KEY", s3_active, note="secret name expected in target environment")
    add("AWS_DEFAULT_REGION", s3_active)
    add("AWS_BUCKET", s3_active)
    add("AWS_ENDPOINT", s3_active, lambda v: valid_url(v, profile, True))

    add("BACKUP_RETENTION_DAYS", profile != "local", lambda v: valid_int(v, 1))
    add("BACKUP_ENCRYPTION_KEY", profile == "production", note="secret name and custody required for production")
    add("BACKUP_OFFHOST_TARGET", profile == "production", note="owner target reference; no endpoint is defined by the repository")
    add("WEB_PORT", profile == "production", lambda v: valid_int(v, 1, 65535))
    add("STAGING_WEB_PORT", profile == "staging", lambda v: valid_int(v, 1, 65535))
    add("DB_CONTAINER_NAME", profile in {"staging", "production"})
    add("DB_CONTAINER", profile in {"staging", "production"})
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description="Read-only Phase 6 configuration audit")
    parser.add_argument("--env-file", required=True, help="env file to inspect; values are never printed")
    parser.add_argument("--profile", required=True, choices=PROFILES)
    parser.add_argument("--strict", action="store_true", help="exit 1 if any audited key is not CONFIGURED or NOT REQUIRED")
    args = parser.parse_args()

    path = Path(args.env_file)
    if not path.is_file():
        print(f"ERROR: env file not found: {path.name}")
        return 2
    try:
        values = parse_env(path)
    except ValueError as exc:
        print(f"ERROR: {exc}")
        return 2

    rows = audit(values, args.profile)
    counts = Counter(status for _, status, _ in rows)

    print(f"Phase 6 configuration audit")
    print(f"File: {path.name}")
    print(f"Profile: {args.profile}")
    print("Values are never printed.")
    print("")
    print(f"{'KEY':<44} {'STATUS':<12} NOTE")
    for key, status, note in rows:
        print(f"{key:<44} {status:<12} {note}")
    print("")
    print("Summary: " + ", ".join(f"{status} {counts.get(status, 0)}" for status in STATUSES))
    print("This audit checks configuration shape only. It does not prove approval, service availability or launch readiness.")

    if args.strict and any(status not in {"CONFIGURED", "NOT REQUIRED"} for status in counts):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
