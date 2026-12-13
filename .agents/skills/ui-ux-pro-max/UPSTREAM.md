# Upstream provenance

- Repository: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Commit: `d638695a5f42a9ccf347025b6703872183d86f1d`
- Source path: `.claude/skills/ui-ux-pro-max`
- Installed path: `.agents/skills/ui-ux-pro-max`
- Installed on: 2026-12-12
- Method: Codex `skill-installer`, GitHub download, explicit commit and project-local destination.
- License: MIT; upstream root license is included as `LICENSE.txt` from the same commit.

Upstream SKILL.md, scripts, data, references and tests are kept as shipped. This provenance file and LICENSE.txt were added locally. No Claude configuration or global skill installation is required; the upstream source path does not determine the local agent runtime.

This skill is vendored separately from the skills managed by `apm.yml` / `apm.lock.yaml`. Update it with the Codex skill installer into a temporary directory first, using a reviewed commit and `--dest` pointing at that directory. Compare with the installed tree, update license/provenance, then run the repository checks, `scripts/validate_data.py` and the project smoke queries documented in `docs/frontend-skill-guide.md`. Do not overwrite local design decisions with generated suggestions.
