# Update log

## 2026-12-12

* **Update**: triển khai website CLB, tư vấn, đăng nhập/session/CSRF, hồ sơ hội viên, gói và đăng ký/gia hạn/hủy theo specs 0003–0004. Thêm migration V2, version/replay/khóa giao dịch và audit; [ADR 0013](adr/0013-fitness-operations.md) ghi nền tảng, cách cấp tài khoản và giới hạn vận hành. Dùng hai [ảnh tư liệu người dùng cung cấp](sources/2026-12-12-club-images.md) lưu local; cập nhật UI, tests, contracts và hướng dẫn chạy. Không triển khai production.

* **Update**: bắt đầu B01 theo yêu cầu người dùng: tạo Spring Boot/Java 21, Maven Wrapper, React/TypeScript/Vite, PostgreSQL Compose, Flyway V1 và health API có security boundary. Thêm [spec/plan 0005](../specs/0005-project-bootstrap.md), unit/integration/E2E tests, workflow CI ứng dụng và [hướng dẫn local](local-development.md); áp dụng nền tảng ADR 0012, cập nhật tài liệu hiện trạng. Chức năng tư vấn, login và hội viên chưa được triển khai.

* **Update**: chuẩn bị [bộ tài liệu bắt đầu build](build-readiness.md) theo phạm vi người dùng chọn: giới thiệu + tư vấn + nhân viên quản lý hồ sơ/thời hạn gói tập, chưa có tài khoản hội viên. Bổ sung spec/plan 0004, chi tiết hóa plan tổng B00–B09, API Markdown draft, data model/test matrix và [ADR 0012 draft](adr/0012-build-foundation.md); cập nhật hướng dẫn, kiến trúc, thuật ngữ và [nguồn xác nhận](sources/2026-12-12-build-scope.md). Chưa tạo mã ứng dụng hoặc cài dependencies.

* **Creation**: thêm [hướng dẫn hệ thống hoạt động](how-the-system-works.md) với sơ đồ quan hệ tài liệu/Codex, quy trình công việc, skill frontend, kiến trúc và luồng tư vấn dự kiến; phân biệt công cụ đang chạy với ứng dụng chưa triển khai. Liên kết từ README và index.

* **Update**: cài skill UI UX Pro Max trong repository với commit đã ghim và giấy phép MIT ([ADR 0011](adr/0011-fitness-frontend-skill.md)); chạy truy vấn Fitness/Gym, React và UX form, đưa phần phù hợp vào định hướng website. Thêm [hướng dẫn dùng skill](frontend-skill-guide.md) và [ghi chú nghiên cứu](research/2026-12-12-frontend-skills.md); cập nhật AGENTS, frontend README và plan, chưa tạo mã ứng dụng.

* **Update**: chuẩn bị cấu trúc Dino Fitness theo yêu cầu, dùng Spring Boot và ReactJS ([ADR 0010](adr/0010-spring-boot-react.md)); thêm hướng dẫn backend/frontend, bản nháp spec/plan, thuật ngữ, định hướng sản phẩm/giao diện và ghi chú nguồn tham khảo. Xem [bảng thay đổi](fitness-setup-changes.md) để rà toàn bộ file; chưa viết mã ứng dụng hoặc thêm dependencies.

* **Update**: focused the template on Codex ([ADR 0009](adr/0009-codex-only.md)); removed Claude, Cursor and Copilot adapters and unused MCP configuration; moved test rules to nested instructions, revised [architecture](architecture.md), [workflow](workflow.md), the [glossary](../GLOSSARY.md) and [checker spec](../specs/0001-repository-check.md). Checks now use ordinary files on Windows and the Makefile accepts a Python executable override.

## 2026-11-17

* **Update**: closed the gaps a documentation review found: our skills used the old glossary name, `verify` could run `log_add.py`, the log-entry claim overstated the checker; [spec 0001](../specs/0001-repository-check.md) now covers every check, tests are self-contained under `tools/tests/`, specs and pages get a status check, research notes moved to [research/](research/README.md), the `to-spec` mapping is complete in [agents/issue-tracker.md](agents/issue-tracker.md), and [ADR 0004](adr/0004-the-glossary-is-glossary-md.md) records why upstream renamed the glossary.
* **Update**: added [workflow.md](workflow.md) (steps, right-sizing, practices, a skill per step), Conventional Commits with [ADR 0008](adr/0008-conventional-commits.md) and the commit check of [spec 0002](../specs/0002-commit-check.md), Matt Pocock's engineering skills pinned and deployed with their configuration in [agents/issue-tracker.md](agents/issue-tracker.md), and the glossary renamed to GLOSSARY.md as the skills did upstream.
* **Creation**: the bundle with its [index](index.md), [guide](guide.md), [architecture page](architecture.md), seven [decisions](adr/index.md) inherited from the template, and the example [spec](../specs/0001-repository-check.md).
