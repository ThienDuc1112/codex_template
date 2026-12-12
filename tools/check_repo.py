#!/usr/bin/env python3
"""Check that the repository layout has not drifted (spec 0001).

Run from anywhere: python3 tools/check_repo.py [ROOT]

  Checks Codex instructions, skill metadata, the knowledge bundle and approved specs.
  AGENTS.md is read directly; adapters for other coding agents are not required (ADR 0009).

Folders named .git, node_modules, apm_modules, .scratch and raw are skipped at any depth.

Standard library only. Exit code 1 on any finding.
"""
import re
import sys
from pathlib import Path

SKIP = {".git", "node_modules", "apm_modules", ".scratch", "raw"}
STATUSES = ("draft", "stable", "deprecated")
SPEC_SECTIONS = ["Intent", "User scenarios", "Requirements", "Success criteria", "Out of scope"]
ENTRY = re.compile(r"^\* \[[^\]]+\]\(([^)]+)\) - \S")
DAY = re.compile(r"^## (\d{4}-\d{2}-\d{2})$", re.M)


def frontmatter(path: Path) -> tuple[dict[str, object], str]:
    """Parse the YAML subset used here: scalars, flow maps kept as strings, dash lists. Returns (fields, body)."""
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        return {}, text
    head, _, body = text[4:].partition("\n---\n")
    fields: dict[str, object] = {}
    key = None
    for line in head.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if line.startswith("  - ") and key:
            items = fields.setdefault(key, [])
            if isinstance(items, list):
                items.append(line[4:].strip().strip("\"'"))
        else:
            key, _, value = line.partition(":")
            key, value = key.strip(), value.split(" #")[0].strip()
            fields[key] = value.strip("\"'") if value else []
    return fields, body


def walk(root: Path, pattern: str):
    for path in sorted(root.rglob(pattern)):
        if not SKIP.intersection(path.relative_to(root).parts):
            yield path


class Checker:
    def __init__(self, root: Path):
        self.root = root.resolve()
        self.findings: list[str] = []

    def rel(self, path: Path) -> str:
        return path.relative_to(self.root).as_posix()

    def fail(self, path: Path, msg: str) -> None:
        self.findings.append(f"{self.rel(path)}: {msg}")

    def instructions(self) -> None:
        agents = self.root / "AGENTS.md"
        if not agents.is_file():
            self.fail(agents, "missing; Codex instructions belong in AGENTS.md")
        for agents in walk(self.root, "AGENTS.md"):
            if not agents.read_text(encoding="utf-8").strip():
                self.fail(agents, "instructions must not be empty")

    def skills(self) -> None:
        skills = self.root / ".agents" / "skills"
        if not skills.is_dir():
            self.findings.append(".agents/skills: missing")
            return
        for folder in sorted(p for p in skills.iterdir() if p.is_dir()):
            skill = folder / "SKILL.md"
            if not skill.exists():
                self.fail(folder, "no SKILL.md")
                continue
            f, _ = frontmatter(skill)
            if f.get("name") != folder.name:
                self.fail(skill, f"name {f.get('name')!r} must equal the folder name {folder.name!r}")
            if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", folder.name):
                self.fail(folder, "folder name must be lowercase letters, digits and single hyphens")
            if not str(f.get("description", "")).strip():
                self.fail(skill, "description is required; it is how a harness decides to load the skill")

    def bundle(self) -> None:
        docs = self.root / "docs"
        if not (docs / "index.md").exists():
            self.findings.append("docs/index.md: missing; it is the map of the knowledge bundle")
            return
        pages = [p for p in walk(docs, "*.md") if p.name not in {"index.md", "log.md"}]
        for page in pages + list(walk(self.root / "specs", "*.md")) + [self.root / "GLOSSARY.md"]:
            if not page.exists():
                continue
            fm, _ = frontmatter(page)
            if not str(fm.get("type", "")).strip():
                self.fail(page, "no OKF frontmatter with a `type`; see docs/guide.md")
            if "status" in fm and fm["status"] not in STATUSES:
                self.fail(page, f"status {fm['status']!r} is not one of {', '.join(STATUSES)} (OKF 0.2)")
        for index in walk(docs, "index.md"):
            self.index(index, docs)
        for page in pages:
            index = next(d / "index.md" for d in page.parents if (d / "index.md").exists())
            target = page.relative_to(index.parent).as_posix()
            if f"]({target})" not in index.read_text(encoding="utf-8"):
                self.fail(page, f"not listed in {self.rel(index)}; a page the index does not list does not exist for an agent")
        self.log(docs / "log.md")

    def index(self, index: Path, docs: Path) -> None:
        fm, body = frontmatter(index)
        allowed = {"okf_version"} if index.parent == docs else set()
        if set(fm) - allowed:
            self.fail(index, f"an index carries no frontmatter{' except okf_version' if allowed else ''} (OKF 0.2 section 8)")
        for line in body.splitlines():
            if not line.strip() or line.startswith("#"):
                continue
            entry = ENTRY.match(line)
            if not entry:
                self.fail(index, f"holds only headings and `* [Title](path) - description` entries (OKF 0.2 section 8), found: {line[:50]}")
            elif "://" not in entry[1] and not (index.parent / entry[1].split("#")[0]).exists():
                self.fail(index, f"entry links to {entry[1]}, which does not exist")

    def log(self, log: Path) -> None:
        if not log.exists():
            self.findings.append("docs/log.md: missing")
            return
        text = log.read_text(encoding="utf-8")
        days = DAY.findall(text)
        if not days:
            self.fail(log, "no `## YYYY-MM-DD` date headings")
        elif days != sorted(days, reverse=True) or len(days) != len(set(days)):
            self.fail(log, "date headings must be unique and newest first (OKF 0.2 section 9); add entries with tools/log_add.py")
        unlinked = [l for l in text.splitlines() if l.startswith("* ") and "](" not in l]
        if unlinked:
            self.fail(log, f"{len(unlinked)} entries link no page, first: {unlinked[0][:60]}")

    def specs(self) -> None:
        for spec in walk(self.root / "specs", "[0-9][0-9][0-9][0-9]-*.md"):
            if spec.name.endswith(".plan.md"):
                continue
            fm, body = frontmatter(spec)
            if "status" not in fm:
                self.fail(spec, "no status; a spec is `draft` until it is approved, then `stable`")
            if fm.get("status") != "stable":
                continue
            headings = re.findall(r"^## (.+?)\s*$", body, flags=re.M)
            present = [h for h in headings if h in SPEC_SECTIONS]
            for section in SPEC_SECTIONS:
                if section not in headings:
                    self.fail(spec, f"missing section `## {section}` (specs/README.md)")
            if present != [s for s in SPEC_SECTIONS if s in present]:
                self.fail(spec, f"sections out of order; expected {', '.join(SPEC_SECTIONS)}")
            for prefix in ("FR", "SC"):
                ids = re.findall(rf"^\s*[-*] ({prefix}-\d{{3}}):", body, flags=re.M)
                dupes = sorted({i for i in ids if ids.count(i) > 1})
                if dupes:
                    self.fail(spec, f"duplicated {prefix} numbers {', '.join(dupes)}; number them uniquely and never reuse one")
            if "[NEEDS CLARIFICATION" in body:
                self.fail(spec, "an approved spec has an open [NEEDS CLARIFICATION]; resolve it or set status: draft")

    def run(self) -> list[str]:
        for step in (self.instructions, self.skills, self.bundle, self.specs):
            step()
        return self.findings


def check(root: Path) -> list[str]:
    """Return every finding for the repository at root; empty when it is consistent."""
    return Checker(root).run()


def main() -> int:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
    findings = check(root)
    if findings:
        print(f"repository drift, {len(findings)} findings:")
        for f in findings:
            print(f"  - {f}")
        return 1
    print("repository consistent")
    return 0


if __name__ == "__main__":
    sys.exit(main())
