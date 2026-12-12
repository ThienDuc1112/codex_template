---
type: Architecture page
title: "Architecture"
description: "The Codex template structure and its checks."
status: stable
---
# Architecture

Codex instructions live in `AGENTS.md`, with test-specific rules in `tools/tests/AGENTS.md`. Skills and their supporting files live directly in `.agents/skills/`. No compatibility routers, mirrors or symlinks are needed (ADR 0009).

`tools/check_repo.py` checks instruction presence, skill metadata, knowledge bundle structure and approved specs. `tools/check_commits.py` validates Conventional Commits. Both use the Python standard library; tests run on ordinary files without symlink privileges.

Specs describe behaviour; adjacent plans describe implementation. The knowledge bundle holds decisions and context with frontmatter, indexes and a log. GitHub Actions runs the checks. No application source or runtime dependencies have been added yet.

## Decisions

- [ADR 0009](adr/0009-codex-only.md): Codex is the supported agent.
- [ADR 0005](adr/0005-docs-is-the-okf-bundle.md): knowledge bundle format.
- [ADR 0007](adr/0007-one-spec-file-per-feature.md): specs and plans.
- [ADR 0008](adr/0008-conventional-commits.md): commit conventions.
