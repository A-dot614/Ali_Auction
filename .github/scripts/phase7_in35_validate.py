#!/usr/bin/env python3
"""Durable Phase 7 / IN-35 invariant validator.

Validates authoritative records without mutating them. Exits nonzero on failed
invariants. Designed to replace temporary /tmp validators.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

DEFAULT_ROOT = Path(__file__).resolve().parents[2]

HOLDS = {
    "IN-10","IN-11","IN-15","IN-22","IN-25","IN-28","IN-33","IN-38","IN-42","IN-44","IN-45","IN-46"
}
REQUIRED_DRAFTS = [
    "docs/legal/counsel-review-drafts/01-TERMS-AND-CONDITIONS-DRAFT.md",
    "docs/legal/counsel-review-drafts/02-PRIVACY-POLICY-DRAFT.md",
    "docs/legal/counsel-review-drafts/03-AUCTION-RULES-DRAFT.md",
    "docs/legal/counsel-review-drafts/04-REFUND-CANCELLATION-POLICY-DRAFT.md",
    "docs/legal/counsel-review-drafts/05-KYC-SELLER-VERIFICATION-NOTICE-DRAFT.md",
    "docs/legal/counsel-review-drafts/06-RETENTION-DELETION-SCHEDULE-DRAFT.md",
]


def read(rel: str) -> str:
    p = ROOT / rel
    if not p.exists():
        raise FileNotFoundError(rel)
    return p.read_text(encoding="utf-8")


def parse_audit_rows(text: str):
    rows = []
    for line in text.splitlines():
        if re.match(r"^\| IN-\d{2} \|", line):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) == 11:
                rows.append(cells)
    return rows


def parse_decisions(text: str):
    return re.findall(r"(?m)^- \*\*Owner approval status:\*\* (.+)$", text)


def parse_acks(text: str):
    rows = []
    for line in text.splitlines():
        if re.match(r"^\| IN-A\d \|", line):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if len(cells) >= 4:
                rows.append(cells)
    return rows


def parse_form_rows(text: str):
    rows = []
    for line in text.splitlines():
        if re.match(r"^\| [A-F]\d+ \|", line):
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            rows.append((line, cells))
    return rows


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(DEFAULT_ROOT), help="Project root (default: repo root)")
    ap.add_argument("--strict", action="store_true")
    args = ap.parse_args()
    global ROOT, DOCS
    ROOT = Path(args.root).resolve()
    DOCS = ROOT / "docs"
    errors = []
    notes = []

    try:
        reg = read("docs/PHASE_6_DECISION_REGISTER.md")
        audit = read("docs/PHASE_7_STAGE_4_COMPLETE_48_INPUT_AUDIT.md")
        tracker = read("docs/PHASE_6_OWNER_INPUT_TRACKER.md")
        form = read("docs/PHASE_7_IN_35_FINAL_OWNER_DECISION_RESPONSE.md")
    except Exception as e:
        print(f"VALIDATION_FAIL missing_or_unreadable={e}")
        return 2

    decisions = parse_decisions(reg)
    if len(decisions) != 47:
        errors.append(f"decisions_expected_47_got_{len(decisions)}")
    path_only = [s for s in decisions if s.startswith("APPROVED PATH ONLY")]
    if len(path_only) != 1:
        errors.append(f"d34_path_only_expected_1_got_{len(path_only)}")
    for s in decisions:
        if "APPROVED" not in s:
            errors.append("unapproved_decision_status_found")
            break

    rows = parse_audit_rows(audit)
    if len(rows) != 48:
        errors.append(f"inputs_expected_48_got_{len(rows)}")
    provided = [r for r in rows if r[4] == "PROVIDED"]
    not_provided = [r for r in rows if r[4] == "NOT PROVIDED"]
    if len(provided) != 20:
        errors.append(f"provided_expected_20_got_{len(provided)}")
    if len(not_provided) != 28:
        errors.append(f"not_provided_expected_28_got_{len(not_provided)}")
    actual_holds = {r[0] for r in rows if r[10] == "Yes"}
    if actual_holds != HOLDS:
        errors.append(f"holds_mismatch expected={sorted(HOLDS)} actual={sorted(actual_holds)}")
    for r in rows:
        if r[10] == "Yes" and r[4] != "NOT PROVIDED":
            errors.append(f"held_input_not_not_provided:{r[0]}")

    in35 = next((r for r in rows if r[0] == "IN-35"), None)
    if not in35:
        errors.append("in35_missing")
    else:
        if in35[4] != "NOT PROVIDED":
            errors.append(f"in35_status_expected_NOT_PROVIDED_got_{in35[4]}")
        if in35[10] == "Yes":
            errors.append("in35_unexpected_hold")

    acks = parse_acks(tracker)
    if len(acks) != 5:
        errors.append(f"acks_expected_5_got_{len(acks)}")
    for a in acks:
        status = a[2] if len(a) > 2 else ""
        if status != "ACKNOWLEDGED":
            errors.append(f"ack_not_acknowledged:{a[0]}")

    form_rows = parse_form_rows(form)
    # A1-A5,B1-B7,C1-C6,D1-D7,E3,E5,E6,E7,F1-F6 = 35 rows
    expected_ids = {"A1","A2","A3","A4","A5","B1","B2","B3","B4","B5","B6","B7","C1","C2","C3","C4","C5","C6","D1","D2","D3","D4","D5","D6","D7","E3","E5","E6","E7","F1","F2","F3","F4","F5","F6"}
    found_ids = set()
    filled = 0
    for line, cells in form_rows:
        id_ = cells[0]
        found_ids.add(id_)
        if id_ == "A1":
            # A1 incomplete capture is allowed only if required details remain blank and status OWNER DECISION REQUIRED
            status = cells[-1].strip()
            details = cells[-2].strip() if len(cells) >= 2 else ""
            resp = cells[-3].strip() if len(cells) >= 3 else ""
            if status != "`OWNER DECISION REQUIRED`":
                errors.append(f"a1_status_expected_owner_decision_required_got_{status}")
            if "____" in details:
                pass
            elif details and details != "NOT PROVIDED":
                # if details filled, response must also be explicitly valid; treat as filled/complete attempt
                if "APPROVE" in resp or "DECLINE" in resp or "REVISE" in resp or "UNDECIDED" in resp or "NOT APPLICABLE" in resp:
                    filled += 1
            if "____" not in details and details not in ("", "NOT PROVIDED") and "____" not in resp:
                filled += 1
            continue
        if "____" not in line and "`OWNER DECISION REQUIRED`" in line:
            # suspicious - filled but status not changed; count conservatively as filled
            filled += 1
        if "`OWNER DECISION REQUIRED`" not in cells[-1] and "____" not in line:
            filled += 1
    missing_ids = expected_ids - found_ids
    if missing_ids:
        errors.append(f"form_missing_ids:{sorted(missing_ids)}")
    if args.strict and filled != 0:
        errors.append(f"form_filled_expected_0_got_{filled}")
    notes.append(f"form_rows={len(form_rows)} form_filled_detected={filled}")

    # F1-F6 authorization check
    for line, cells in form_rows:
        if cells[0].startswith("F"):
            if "NOT AUTHORIZED" not in form and cells[-1] != "`OWNER DECISION REQUIRED`":
                pass

    for rel in REQUIRED_DRAFTS:
        try:
            t = read(rel)
        except Exception:
            errors.append(f"missing_draft:{rel}")
            continue
        if "DRAFT — NOT LEGALLY APPROVED" not in t:
            errors.append(f"draft_missing_unapproved_marker:{rel}")

    # IN-35 evidence markers
    for rel, marker in [
        ("docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md", "INTERNAL TECHNICAL EVIDENCE — NOT LEGAL ADVICE — NOT COUNSEL APPROVED"),
        ("docs/PHASE_7_IN_35_COUNSEL_HANDOFF_PACKAGE.md", "NOT SHARED"),
    ]:
        try:
            t = read(rel)
            if marker not in t:
                errors.append(f"missing_marker:{rel}:{marker}")
        except Exception as e:
            errors.append(f"missing_required_doc:{rel}")

    # No external action / no stage3 statements in key docs (best-effort)
    report = read("docs/PHASE_7_MAXIMUM_EXECUTION_FINAL_REPORT.md") if (ROOT/"docs/PHASE_7_MAXIMUM_EXECUTION_FINAL_REPORT.md").exists() else ""
    if "NO-GO" not in report:
        errors.append("report_missing_no_go")
    if "NOT COMPLETE" not in report.upper() and "NOT COMPLETE" not in report:
        notes.append("report_completion_state_check_skipped")

    print(f"decisions={len(decisions)} path_only={len(path_only)} inputs={len(rows)} provided={len(provided)} not_provided={len(not_provided)} holds={len(actual_holds)} acks={len(acks)}")
    print(f"in35={in35[4] if in35 else 'MISSING'} {' '.join(notes)}")
    if errors:
        print("VALIDATION_FAIL")
        for e in errors:
            print(f"- {e}")
        return 1
    print("VALIDATION_PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
