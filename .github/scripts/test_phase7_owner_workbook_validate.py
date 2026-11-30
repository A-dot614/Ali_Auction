import subprocess, sys, tempfile
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / '.github/scripts/phase7_owner_workbook_validate.py'
WORKBOOK = ROOT / 'docs/PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md'

class TestWorkbookValidator(unittest.TestCase):
    def run_cmd(self, file, *args):
        return subprocess.run([sys.executable, str(SCRIPT), '--file', str(file), *args], text=True, capture_output=True, cwd=ROOT)

    def test_workbook_ok(self):
        r = self.run_cmd(WORKBOOK)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn('WORKBOOK_OK', r.stdout)

    def test_missing_file_fails(self):
        r = self.run_cmd(ROOT/'docs/nope.md')
        self.assertEqual(r.returncode, 2)
        self.assertIn('WORKBOOK_FAIL', r.stdout)

    def test_require_complete_fails_for_template(self):
        r = self.run_cmd(WORKBOOK, '--require-complete')
        self.assertEqual(r.returncode, 1)
        self.assertIn('WORKBOOK_INCOMPLETE', r.stdout)

    def test_missing_anchor_fails(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td)/'w.md'
            p.write_text(WORKBOOK.read_text().replace('## D. Twelve individual hold decisions','## D missing'), encoding='utf-8')
            r = self.run_cmd(p)
            self.assertEqual(r.returncode, 1)
            self.assertIn('missing_anchor', r.stdout)

    def test_a1_approve_preserved(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td)/'w.md'
            p.write_text(WORKBOOK.read_text().replace('| Existing exact response (preserved) | `APPROVE` |', '| Existing exact response (preserved) | `YES` |', 1), encoding='utf-8')
            r = self.run_cmd(p)
            self.assertEqual(r.returncode, 1)
            self.assertIn('a1_exact_approve_not_preserved', r.stdout)

    def test_missing_hold_block_fails(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td)/'w.md'
            p.write_text(WORKBOOK.read_text().replace('### HOLD-IN-38 —', '### HOLD-IN-38-MISSING —', 1), encoding='utf-8')
            r = self.run_cmd(p)
            self.assertEqual(r.returncode, 1)
            self.assertIn('missing_or_invalid_id:HOLD-IN-38', r.stdout)

    def test_missing_f_execution_field_fails(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td)/'w.md'
            text = WORKBOOK.read_text()
            # remove all NOT AUTHORIZED markers within F1 block
            start = text.index('### F1 — Identify prospective counsel')
            end = text.index('### F2 — Contact prospective counsel')
            f1 = text[start:end].replace('`NOT AUTHORIZED`', '`NOT ANSWERED`')
            text = text[:start] + f1 + text[end:]
            p.write_text(text, encoding='utf-8')
            r = self.run_cmd(p)
            self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
            self.assertIn('f_missing_not_authorized:F1', r.stdout)

    def test_provided_status_preserved(self):
        with tempfile.TemporaryDirectory() as td:
            p = Path(td)/'w.md'
            p.write_text(WORKBOOK.read_text().replace('### IN-01 — Auction format approval\n\n- **Current authoritative status:** `CLOSED — EVIDENCE VERIFIED` (authoritative input status `PROVIDED`; preserved).', '### IN-01 — Auction format approval\n\n- **Current authoritative status:** `NOT PROVIDED`.', 1), encoding='utf-8')
            r = self.run_cmd(p)
            self.assertEqual(r.returncode, 1)
            self.assertIn('provided_input_status_not_preserved:IN-01', r.stdout)

if __name__ == '__main__':
    unittest.main()
