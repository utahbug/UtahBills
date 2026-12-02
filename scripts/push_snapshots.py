"""Push tested data only; retry a race only across documentation-only Main changes."""
import subprocess
from pathlib import Path


def preserve(root, attempts=3):
    def git(*args, check=True):
        return subprocess.run(["git", "-C", str(root), *args], check=check, text=True, capture_output=True)
    if git("status", "--porcelain", "--untracked-files=no").stdout.strip():
        raise RuntimeError("Tracked files changed after snapshot commit")
    for attempt in range(attempts):
        parent = git("rev-parse", "HEAD^").stdout.strip()
        changed = git("diff", "--name-only", parent, "HEAD").stdout.splitlines()
        if not changed or any(not name.startswith("data/") for name in changed):
            raise RuntimeError("Only a tested data snapshot commit may be preserved")
        git("fetch", "origin", "main")
        remote = git("rev-parse", "origin/main").stdout.strip()
        if remote != parent:
            if git("merge-base", "--is-ancestor", parent, remote, check=False).returncode:
                raise RuntimeError("Main diverged; retain unpublished evidence and rerun required checks")
            intervening = git("log", "--format=", "--name-only", parent + ".." + remote).stdout.splitlines()
            intervening = [name for name in intervening if name]
            if not intervening or any(not (name.startswith("docs/") and name.endswith(".md")) for name in intervening):
                raise RuntimeError("Main changed code/data/configuration; no publication of stale tested output")
            git("rebase", "--onto", remote, parent)
        pushed = git("push", "origin", "HEAD:main", check=False)
        if pushed.returncode == 0:
            return git("rev-parse", "HEAD").stdout.strip()
    raise RuntimeError("Snapshot push did not succeed after bounded retries; evidence retained, publication blocked")

if __name__ == "__main__":
    print("Tested snapshot preserved:", preserve(Path.cwd()))
