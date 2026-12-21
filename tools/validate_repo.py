"""Read-only repository checks. CI is detection, not a gameplay or push gate."""
import argparse
import json
import re
import subprocess
from pathlib import Path
from tools.validate_checkpoint import validate, validate_transition, TERMINAL

CHECKPOINT = "state/current_run.json"
ROOT = Path(__file__).resolve().parents[1]
def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True)
def runtime_path_allowed(path):
    return path == "LESSONS_LEARNED.md" or (path.startswith(("state/", "runs/", "knowledge/")) and path != "state/checkpoint.schema.json")
def secret_findings(text):
    patterns = [r"gh[pousr]_" + r"[A-Za-z0-9]{30,}", r"github_" + r"pat_[A-Za-z0-9_]{20,}", r"sk-" + r"[A-Za-z0-9_-]{32,}", r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"]
    return [i for i,p in enumerate(patterns,1) if re.search(p,text)]
def blob(rev, path):
    return json.loads(git("show", f"{rev}:{path}"))
def repo_checks():
    errors = []
    for path in git("ls-files","-z").split("\0"):
        if not path or not (ROOT/path).is_file():
            continue
        p = ROOT/path
        try:
            text = p.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        if p.suffix == ".json":
            try: json.loads(text)
            except ValueError: errors.append(f"invalid JSON: {path}")
        # Scanner source and synthetic tests contain deliberately constructed patterns.
        if path not in ("tools/validate_repo.py","tests/test_checkpoint.py") and secret_findings(text):
            errors.append(f"possible secret pattern in {path} (value withheld)")
        if p.suffix == ".md":
            for dest in re.findall(r"\]\(([^)]+)\)", text):
                target = dest.split("#",1)[0].strip()
                if not target or target.startswith(("https://","http://","mailto:")):
                    continue
                if not (p.parent/target).exists():
                    errors.append(f"broken relative link: {path} -> {target}")
    current = json.loads((ROOT/CHECKPOINT).read_text())
    errors.extend(validate(current))
    return errors

def history_checks(before, after, branch):
    errors = []
    if branch == "runtime":
        base = git("merge-base","origin/main",after).strip()
        paths = git("diff","--name-only","-z",base,after).split("\0")
        errors += [f"runtime contains control-path drift: {p}" for p in paths if p and not runtime_path_allowed(p)]
        if not before or set(before) == {"0"}:
            before = base
    if not before or set(before) == {"0"} or before == after:
        return errors
    # Check every first-parent commit, including intermediate checkpoint updates.
    if subprocess.run(["git","merge-base","--is-ancestor",before,after],cwd=ROOT).returncode:
        return errors + ["non-fast-forward or missing history"]
    for commit in git("rev-list","--first-parent","--reverse",f"{before}..{after}").splitlines():
        parent = git("rev-parse",commit+"^").strip()
        old,new = blob(parent,CHECKPOINT),blob(commit,CHECKPOINT)
        errors.extend(f"{commit[:8]}: {e}" for e in validate(new))
        errors.extend(f"{commit[:8]}: {e}" for e in validate_transition(old,new))
        if old["run_id"] != new["run_id"] and old["status"] in TERMINAL:
            rid = old["run_id"]
            if not isinstance(rid,str) or not re.fullmatch(r"[A-Za-z0-9_-]+",rid):
                errors.append("invalid archived run id")
                continue
            try:
                archived=blob(commit,f"runs/{rid}/final_checkpoint.json")
                if archived != old: errors.append(f"final checkpoint archive mismatch: {rid}")
                git("show",f"{commit}:runs/{rid}/report.md")
            except (subprocess.CalledProcessError,ValueError):
                errors.append(f"missing final checkpoint/report: {rid}")
    return errors

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--before",default="")
    parser.add_argument("--after",default="HEAD")
    parser.add_argument("--branch",default="main")
    args=parser.parse_args()
    errors=repo_checks()+history_checks(args.before,args.after,args.branch)
    if errors:
        print("\n".join(errors))
        return 1
    print("Repository and checkpoint checks passed")
    return 0
if __name__ == "__main__":
    raise SystemExit(main())
