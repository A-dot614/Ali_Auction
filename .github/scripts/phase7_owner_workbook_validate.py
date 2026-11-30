#!/usr/bin/env python3
"""Read-only validator for Phase 7 owner decision completion workbook.

This script never mutates authoritative records. It checks structure, required
ID coverage, key status markers, and required fields. It exits nonzero only
when --require-complete is passed and required workbook fields are incomplete,
or when structural/invariant errors are found.
"""
from __future__ import annotations
import argparse, re
from pathlib import Path
from collections import Counter

EXPECTED_AF = ["A1","A2","A3","A4","A5","B1","B2","B3","B4","B5","B6","B7","C1","C2","C3","C4","C5","C6","D1","D2","D3","D4","D5","D6","D7","E3","E5","E6","E7","F1","F2","F3","F4","F5","F6"]
EXPECTED_IN = [f"IN-{i:02d}" for i in range(1,49)]
EXPECTED_HOLDS = ["HOLD-IN-10","HOLD-IN-11","HOLD-IN-15","HOLD-IN-22","HOLD-IN-25","HOLD-IN-28","HOLD-IN-33","HOLD-IN-38","HOLD-IN-42","HOLD-IN-44","HOLD-IN-45","HOLD-IN-46"]
PROVIDED_IN = {"IN-01","IN-02","IN-03","IN-04","IN-05","IN-06","IN-07","IN-08","IN-09","IN-14","IN-16","IN-19","IN-21","IN-26","IN-27","IN-36","IN-37","IN-40","IN-41","IN-48"}


def section(text: str, heading: str, next_heading: str | None = None) -> str:
    m = re.search(rf"(?ms)^{re.escape(heading)}\s*$", text)
    if not m:
        return ""
    start = m.end()
    if next_heading:
        n = re.search(rf"(?ms)^{re.escape(next_heading)}\s*$", text[start:])
        end = start + n.start() if n else len(text)
    else:
        end = len(text)
    return text[start:end]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", default="docs/PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md")
    ap.add_argument("--require-complete", action="store_true", help="Exit 1 if required workbook fields are incomplete")
    args = ap.parse_args()
    p = Path(args.file)
    if not p.exists():
        print(f"WORKBOOK_FAIL missing_file={p}")
        return 2
    text = p.read_text(encoding="utf-8")
    errors = []
    warnings = []

    anchors = ["## A. A1 completion (OWNER DECISION REQUIRED)", "## B. Remaining owner decisions", "## C. Input register decisions (IN-01 through IN-48; all accounted for)", "## D. Twelve individual hold decisions", "## E. F1–F6 execution authorization (NOT AUTHORIZED)", "## F. IN-35 legal/privacy decision"]
    for a in anchors:
        if a not in text:
            errors.append(f"missing_anchor:{a}")

    ids = re.findall(r"^### ((?:A|B|C|D|E|F)\d+|IN-\d{2}|HOLD-IN-\d{2}) [^\n]*$", text, re.M)
    counts = Counter(ids)
    for id_, n in counts.items():
        if n != 1:
            errors.append(f"duplicate_id:{id_}:{n}")
    for id_ in EXPECTED_AF + EXPECTED_IN + EXPECTED_HOLDS:
        if counts.get(id_, 0) != 1:
            errors.append(f"missing_or_invalid_id:{id_}")

    # A1 checks
    a1 = section(text, "## A. A1 completion (OWNER DECISION REQUIRED)", "## B. Remaining owner decisions")
    if "### A1 —" not in a1:
        errors.append("missing_a1_heading")
    if "| Existing exact response (preserved) | `APPROVE` |" not in a1:
        errors.append("a1_exact_approve_not_preserved")
    for field in ["Responsible person and role (REQUIRED)", "Exact approved scope (REQUIRED)", "Limits and exclusions (REQUIRED)", "Decision date (REQUIRED)", "Evidence/reference (REQUIRED)"]:
        m = re.search(rf"\| {re.escape(field)} \| ([^|]+) \|", a1)
        if not m:
            errors.append(f"a1_missing_field:{field}")
        elif m.group(1).strip() in {"`NOT ANSWERED`", "", "____"}:
            warnings.append(f"a1_incomplete:{field}")

    # Hold records must have required fields
    hold_section = section(text, "## D. Twelve individual hold decisions", "## E. F1–F6 execution authorization (NOT AUTHORIZED)")
    for hid in EXPECTED_HOLDS:
        block_m = re.search(rf"(?ms)^### {re.escape(hid)} [^\n]*\n(.*?)(?=^### HOLD-IN-|\Z)", hold_section)
        if not block_m:
            errors.append(f"missing_hold_block:{hid}")
            continue
        block = block_m.group(1)
        for field in ["Selected decision", "Exact scope", "Limits and exclusions", "Responsible person", "Prerequisites", "Decision date", "Evidence/reference", "Separate execution instruction (if applicable)", "Workbook status"]:
            if f"| {field} |" not in block:
                errors.append(f"hold_missing_field:{hid}:{field}")
        if "`NOT ANSWERED`" not in block:
            pass

    # F1-F6 must be in section E with separate execution instruction field
    e_section = section(text, "## E. F1–F6 execution authorization (NOT AUTHORIZED)", "## F. IN-35 legal/privacy decision")
    for fid in ["F1","F2","F3","F4","F5","F6"]:
        block_m = re.search(rf"(?ms)^### {re.escape(fid)} [^\n]*\n(.*?)(?=^### F\d+|\Z)", e_section)
        if not block_m:
            errors.append(f"missing_f_block:{fid}")
            continue
        block = block_m.group(1)
        for field in ["Owner approves this action? (YES/NO/REVISE/UNDECIDED)", "Exact activity", "Target environment or provider", "Scope", "Responsible person", "Limits and exclusions", "Prerequisites", "Evidence to be produced", "Explicit execution instruction", "Workbook status"]:
            if f"| {field} |" not in block:
                errors.append(f"f_missing_field:{fid}:{field}")
        if "`NOT AUTHORIZED`" not in block:
            errors.append(f"f_missing_not_authorized:{fid}")

    # IN-35 section checks
    f_section = section(text, "## F. IN-35 legal/privacy decision")
    for field in ["Qualified Canadian counsel/firm", "Written review reference", "Review date", "Jurisdictional scope", "Six versioned reviewed legal deliverables", "Written approval/revisions/unresolved questions for each", "Owner acceptance", "Separate authorization to record IN-35 as PROVIDED"]:
        if f"| {field} |" not in f_section:
            errors.append(f"in35_missing_field:{field}")
    if "IN-35 remains `NOT PROVIDED`" not in f_section:
        errors.append("in35_status_missing")
    if "DRAFT — NOT LEGALLY APPROVED" not in f_section:
        errors.append("in35_draft_marker_missing")

    # provided inputs accounted and status preserved
    c_section = section(text, "## C. Input register decisions (IN-01 through IN-48; all accounted for)", "## D. Twelve individual hold decisions")
    for id_ in PROVIDED_IN:
        if f"### {id_} " not in c_section:
            errors.append(f"missing_provided_input:{id_}")
        else:
            block_m = re.search(rf"(?ms)^### {re.escape(id_)} [^\n]*\n(.*?)(?=^### IN-|\Z)", c_section)
            block = block_m.group(1) if block_m else ""
            if "CLOSED — EVIDENCE VERIFIED" not in block or "authoritative input status `PROVIDED`; preserved" not in block:
                errors.append(f"provided_input_status_not_preserved:{id_}")

    # no accidental authorization/status changes in template
    if "Stage 3 unstarted" not in text or "INTERNAL BETA NO-GO" not in text:
        errors.append("status_preservation_markers_missing")

    not_answered = text.count("`NOT ANSWERED`")
    not_authorized = text.count("`NOT AUTHORIZED`")
    print(f"workbook={p}")
    print(f"ids={len(ids)} unique={len(counts)} not_answered_markers={not_answered} not_authorized_markers={not_authorized} warnings={len(warnings)} errors={len(errors)}")
    for w in warnings:
        print(f"WARNING {w}")
    for e in errors:
        print(f"ERROR {e}")
    if errors:
        print("WORKBOOK_FAIL")
        return 1
    if args.require_complete and (not_answered > 0 or warnings):
        print("WORKBOOK_INCOMPLETE")
        return 1
    print("WORKBOOK_OK")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
