#!/usr/bin/env bash
# Lightweight pre-merge secret scan. Full secret scanning is still required at
# the hosting provider; this catches obvious committed credentials.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT"

PATTERN='sk_live_|rk_live_|whsec_|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|xox[baprs]-'

if grep -RInE "$PATTERN" \
    --exclude-dir=.git \
    --exclude-dir=node_modules \
    --exclude-dir=vendor \
    --exclude-dir=dist \
    --exclude-dir=build \
    --exclude-dir=.dart_tool \
    --exclude='*.lock' \
    --exclude='*.md' \
    --exclude='scan-secrets.sh' \
    --exclude='*.example' \
    . ; then
  echo 'Potential secret committed. Review the matches above.' >&2
  exit 1
fi

echo 'No obvious secrets found.'
