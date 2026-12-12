---
type: Architecture Decision Record
title: "Use Codex directly without agent compatibility adapters"
description: "Remove other agents' configuration while retaining skills, project knowledge and checks."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Use Codex directly without agent compatibility adapters

The user requested a Codex-focused repository and removal of unnecessary files. We support Codex through `AGENTS.md` and `.agents/skills/` and remove Claude, Cursor and Copilot adapters, their editor settings and the unused shared MCP JSON. Maintaining several agent integrations adds rules and Windows symlink requirements without serving this project's intended use.

This supersedes ADRs 0001, 0002, 0003 and 0006. Durable knowledge still belongs in repository files; the template no longer claims that committed settings disable memory across different products. Historical ADRs remain available for context.

## Consequences

Pattern-specific test rules move to `tools/tests/AGENTS.md`. The checker validates Codex instructions, skills, the bundle and specs; adapters and MCP JSON are outside its scope. Tests use ordinary files on Windows. Existing skills, their provenance, CI, specs and documentation stay because Codex uses them. Other agents would need their own configuration restored if support is added later.
