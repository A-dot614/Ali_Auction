import subprocess, sys, tempfile, shutil
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / '.github/scripts/phase7_in35_validate.py'

class TestPhase7Validator(unittest.TestCase):
    def run_validator(self, cwd):
        r = subprocess.run([sys.executable, str(SCRIPT), '--strict', '--root', str(cwd)], cwd=ROOT, text=True, capture_output=True)
        return r.returncode, r.stdout + r.stderr

    def test_current_repo_passes(self):
        code, out = self.run_validator(ROOT)
        self.assertEqual(code, 0, out)
        self.assertIn('VALIDATION_PASS', out)

    def test_detects_in35_status_tamper(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            shutil.copytree(ROOT / 'docs', tmp / 'docs')
            shutil.copytree(ROOT / '.github', tmp / '.github')
            p = tmp / 'docs/PHASE_7_STAGE_4_COMPLETE_48_INPUT_AUDIT.md'
            lines=p.read_text().splitlines()
            out=[]
            for l in lines:
                if l.startswith('| IN-35 |'):
                    out.append(l.replace('| NOT PROVIDED |', '| PROVIDED |', 1))
                else:
                    out.append(l)
            p.write_text('\n'.join(out)+'\n')
            code, out = self.run_validator(tmp)
            self.assertNotEqual(code, 0)
            self.assertIn('VALIDATION_FAIL', out)

    def test_detects_hold_tamper(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            shutil.copytree(ROOT / 'docs', tmp / 'docs')
            shutil.copytree(ROOT / '.github', tmp / '.github')
            p = tmp / 'docs/PHASE_7_STAGE_4_COMPLETE_48_INPUT_AUDIT.md'
            lines=p.read_text().splitlines()
            out=[]
            for l in lines:
                if l.startswith('| IN-10 |'):
                    parts=l.split('|')
                    parts[11]=' No '
                    out.append('|'.join(parts))
                else:
                    out.append(l)
            p.write_text('\n'.join(out)+'\n')
            code, out = self.run_validator(tmp)
            self.assertNotEqual(code, 0)
            self.assertIn('holds_mismatch', out)

if __name__ == '__main__':
    unittest.main()
