# Architecture decision records

* [ADR format](README.md) - when to write an architecture decision record and how.
* [0001](0001-agents-md-is-the-source-of-truth.md) - AGENTS.md is the source of truth for agent instructions; CLAUDE.md is a one-line router (superseded by 0009)
* [0002](0002-pattern-rules-have-one-source-and-a-mirror.md) - Pattern-scoped rules have one source and one mirror (superseded by 0009)
* [0003](0003-symlinks-for-skills-and-cursor-mcp.md) - Skills and the Cursor MCP file are symlinks, with copies as the Windows fallback (superseded by 0009)
* [0004](0004-the-glossary-is-glossary-md.md) - The glossary is GLOSSARY.md at the repository root
* [0005](0005-docs-is-the-okf-bundle.md) - docs/ is the OKF bundle; glossary, specs and raw files live outside it
* [0006](0006-the-repository-is-the-memory.md) - Harness memory is off; the repository is the memory (superseded by 0009)
* [0007](0007-one-spec-file-per-feature.md) - One spec file per feature in specs/, the how in a plan next to it
* [0008](0008-conventional-commits.md) - Commit messages and pull request titles follow Conventional Commits

* [0009](0009-codex-only.md) - Codex instructions and skills directly; remove compatibility adapters and symlink requirements
* [0010](0010-spring-boot-react.md) - Dino Fitness dùng Spring Boot backend, ReactJS frontend và hợp đồng API chung
* [0011](0011-fitness-frontend-skill.md) - UI UX Pro Max làm skill thiết kế fitness/React, ghim phiên bản và không mở rộng phạm vi ứng dụng
* [0012](0012-build-foundation.md) - nền tảng bootstrap, superseded by 0013
* [0013](0013-fitness-operations.md) - nền tảng nghiệp vụ: JdbcTemplate/transaction, session auth, tài khoản staff và ảnh có nguồn
