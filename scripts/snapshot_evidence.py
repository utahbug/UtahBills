"""Retain unpublished acquisition changes; never promote or modify source snapshots."""
import hashlib
import json
import subprocess
from pathlib import Path


def capture(root, destination):
    root, destination = Path(root), Path(destination)
    def git(*args):
        return subprocess.check_output(["git", "-C", str(root), *args])
    names = set(git("diff", "--name-only", "-z", "HEAD", "--", "data").decode().split("\0"))
    names.update(git("ls-files", "--others", "--exclude-standard", "-z", "--", "data").decode().split("\0"))
    entries = []
    for name in sorted(names - {""}):
        source = root / name
        if not source.resolve().is_relative_to((root / "data").resolve()):
            raise ValueError("Snapshot evidence path outside data")
        entry = {"path": name, "deleted": not source.exists()}
        if source.exists():
            body = source.read_bytes()
            target = destination / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(body)
            entry.update(bytes=len(body), sha256=hashlib.sha256(body).hexdigest())
        entries.append(entry)
    report = {"state": "UNPUBLISHED acquisition evidence; tests and publication not established",
              "baseCommit": git("rev-parse", "HEAD").decode().strip(), "files": entries}
    destination.mkdir(parents=True, exist_ok=True)
    (destination / "manifest.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report

if __name__ == "__main__":
    print(json.dumps(capture(Path.cwd(), Path("test-results/acquired-snapshot")), indent=2))
