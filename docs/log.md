# Update log

## 2026-12-12

* **Update**: focused the template on Codex ([ADR 0009](adr/0009-codex-only.md)); removed Claude, Cursor and Copilot adapters and unused MCP configuration; moved test rules to nested instructions, revised [architecture](architecture.md), [workflow](workflow.md), the [glossary](../GLOSSARY.md) and [checker spec](../specs/0001-repository-check.md). Checks now use ordinary files on Windows and the Makefile accepts a Python executable override.

## 2026-11-17

* **Update**: closed the gaps a documentation review found: our skills used the old glossary name, `verify` could run `log_add.py`, the log-entry claim overstated the checker; [spec 0001](../specs/0001-repository-check.md) now covers every check, tests are self-contained under `tools/tests/`, specs and pages get a status check, research notes moved to [research/](research/README.md), the `to-spec` mapping is complete in [agents/issue-tracker.md](agents/issue-tracker.md), and [ADR 0004](adr/0004-the-glossary-is-glossary-md.md) records why upstream renamed the glossary.
* **Update**: added [workflow.md](workflow.md) (steps, right-sizing, practices, a skill per step), Conventional Commits with [ADR 0008](adr/0008-conventional-commits.md) and the commit check of [spec 0002](../specs/0002-commit-check.md), Matt Pocock's engineering skills pinned and deployed with their configuration in [agents/issue-tracker.md](agents/issue-tracker.md), and the glossary renamed to GLOSSARY.md as the skills did upstream.
* **Creation**: the bundle with its [index](index.md), [guide](guide.md), [architecture page](architecture.md), seven [decisions](adr/index.md) inherited from the template, and the example [spec](../specs/0001-repository-check.md).
