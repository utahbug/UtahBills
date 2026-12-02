import hashlib
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from snapshot_evidence import capture
from push_snapshots import preserve

class Reliability(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.remote = self.root / "remote.git"
        self.git(self.root, "init", "--bare", str(self.remote))
        self.local = self.root / "local"
        self.git(self.root, "clone", str(self.remote), str(self.local))
        self.identity(self.local)
        self.git(self.local, "checkout", "-b", "main")
        self.commit(self.local, "data/catalog.json", '{"accepted":true}')
        self.git(self.local, "push", "-u", "origin", "main")
        self.other = self.root / "other"
        self.git(self.root, "clone", "--branch", "main", str(self.remote), str(self.other))
        self.identity(self.other)
    def git(self, root, *args):
        return subprocess.check_output(["git", "-C", str(root), *args], stderr=subprocess.DEVNULL).decode().strip()
    def identity(self, root):
        self.git(root, "config", "user.name", "Fixture")
        self.git(root, "config", "user.email", "fixture@example.invalid")
    def commit(self, root, name, value):
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value, encoding="utf-8")
        self.git(root, "add", name)
        self.git(root, "commit", "-m", "Fixture change")
    def test_normal_and_documentation_race(self):
        self.commit(self.local, "data/catalog.json", '{"verified":316}')
        first = preserve(self.local)
        self.assertEqual(self.git(self.remote, "rev-parse", "main"), first)
        self.git(self.other, "pull", "--ff-only")
        self.commit(self.local, "data/calendar.json", '{"verified":104}')
        self.commit(self.other, "docs/handoff.md", "Owner documentation")
        self.git(self.other, "push")
        final = preserve(self.local)
        self.assertEqual(self.git(self.remote, "rev-parse", "main"), final)
        self.assertEqual((self.local / "docs/handoff.md").read_text(), "Owner documentation")
        self.assertEqual(json.loads((self.local / "data/calendar.json").read_text()), {"verified":104})
    def test_code_data_and_configuration_races_fail_closed(self):
        self.commit(self.local, "data/catalog.json", '{"verified":316}')
        for name in ["app.js", "data/calendar.json", ".github/workflows/pages.yml", "AGENTS.md"]:
            self.commit(self.other, name, "New upstream content")
            self.git(self.other, "push")
            before = self.git(self.remote, "rev-parse", "main")
            with self.assertRaisesRegex(RuntimeError, "code/data/configuration"):
                preserve(self.local)
            self.assertEqual(self.git(self.remote, "rev-parse", "main"), before)
    def test_non_data_commit_rejected(self):
        self.commit(self.local, "app.js", "Unrelated change")
        with self.assertRaisesRegex(RuntimeError, "Only a tested data"):
            preserve(self.local)
    def test_capture_preserves_changed_new_deleted_and_accepted_data(self):
        self.commit(self.local, "data/deleted.json", "old")
        (self.local / "data/deleted.json").unlink()
        (self.local / "data/catalog.json").write_text('{"verified":316}')
        (self.local / "data/new.json").write_text("raw evidence")
        (self.local / "unrelated.txt").write_text("exclude")
        before = self.git(self.local, "rev-parse", "HEAD")
        report = capture(self.local, self.root / "evidence")
        self.assertEqual(report["baseCommit"], before)
        self.assertEqual(len(report["files"]), 3)
        for entry in report["files"]:
            if not entry["deleted"]:
                body = (self.local / entry["path"]).read_bytes()
                self.assertEqual(hashlib.sha256(body).hexdigest(), entry["sha256"])
                self.assertEqual((self.root / "evidence" / entry["path"]).read_bytes(), body)
        self.assertEqual(self.git(self.local, "rev-parse", "HEAD"), before)
        self.assertIn("UNPUBLISHED", report["state"])
        self.assertEqual(json.loads(self.git(self.local, "show", "HEAD:data/catalog.json")), {"accepted":True})

if __name__ == "__main__":
    unittest.main()
