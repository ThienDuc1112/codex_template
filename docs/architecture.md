---
type: Architecture page
title: "Architecture"
description: "Dino Fitness: ranh giới Spring Boot, ReactJS và hợp đồng API dự kiến."
status: stable
---
# Kiến trúc Dino Fitness

Spring Boot là backend, ReactJS là frontend theo yêu cầu người dùng ([ADR 0010](adr/0010-spring-boot-react.md)). B01 đã có backend, frontend và PostgreSQL local chạy được theo [spec 0005](../specs/0005-project-bootstrap.md). Đã triển khai public content/tư vấn và khu vực nhân viên theo specs 0003–0004, dùng PostgreSQL và JdbcTemplate/transaction theo ADR 0013.

| Phần | Trách nhiệm dự kiến | Trạng thái |
|---|---|---|
| `frontend/` | Website tiếng Việt và khu vực nhân viên quản lý hội viên/tư vấn | Đã có nghiệp vụ local và tests |
| `backend/` | Nội dung, tư vấn, xác thực nhân viên, hội viên, đăng ký gói và audit | Đã có nghiệp vụ local và tests |
| `contracts/` | Request/response, quyền, validation và lỗi thống nhất giữa hai phần | OpenAPI health + hợp đồng nghiệp vụ Markdown draft |

Phạm vi bản đầu đã chọn: giới thiệu, tư vấn và nhân viên quản lý hồ sơ/thời hạn gói tập. Hội viên không có tài khoản. Thanh toán, booking, CMS và hồ sơ sức khỏe ngoài phạm vi. [ADR 0012](adr/0012-build-foundation.md) ghi nền tảng đã dùng: PostgreSQL, Maven, TypeScript/Vite và hướng session auth. ADR 0013 thay thế lựa chọn persistence bằng JdbcTemplate và triển khai session login, nghiệp vụ/audit; không thêm dependencies runtime mới. Thứ tự build ở [plan tổng](../specs/0003-fitness-website.plan.md), dữ liệu/nghiệp vụ ở [plan hội viên](../specs/0004-member-management.plan.md).

Phần công khai không trả dữ liệu hội viên/tư vấn. Các API nhân viên yêu cầu xác thực ở backend; frontend ẩn trang/nút không đủ để bảo vệ dữ liệu. Quy tắc ngày, transaction và lịch sử cần được kiểm tra trước khi nhận dữ liệu vận hành thật.

Luồng tương lai: khách truy cập → ReactJS → hợp đồng API → Spring Boot → nơi lưu được chọn sau. Giao diện chỉ hiển thị thành công khi backend xác nhận lưu, và chỉ công bố nội dung kinh doanh đã xác nhận.

Codex đọc `AGENTS.md`, với quy tắc cục bộ tại backend/frontend và `tools/tests/AGENTS.md`. Skills ở `.agents/skills/`; không cần adapters hoặc symlink của agent khác (ADR 0009).

`tools/check_repo.py` checks instruction presence, skill metadata, knowledge bundle structure and approved specs. `tools/check_commits.py` validates Conventional Commits. Both use the Python standard library; tests run on ordinary files without symlink privileges.

Specs mô tả hành vi; plan kế bên ghi cách xây dựng. GitHub Actions có workflow application để build/test ứng dụng và E2E với PostgreSQL. Health không trả thông tin cấu hình; private API có session/role và CSRF cho thao tác ghi. Hướng dẫn chạy ở [local development](local-development.md).

## Decisions

- [ADR 0009](adr/0009-codex-only.md): Codex is the supported agent.
- [ADR 0005](adr/0005-docs-is-the-okf-bundle.md): knowledge bundle format.
- [ADR 0007](adr/0007-one-spec-file-per-feature.md): specs and plans.
- [ADR 0008](adr/0008-conventional-commits.md): commit conventions.
- [ADR 0010](adr/0010-spring-boot-react.md): stack và tách backend/frontend.
- [ADR 0013](adr/0013-fitness-operations.md): nền tảng hiện hành, transaction, security và cấp tài khoản.

## Sources

- [Yêu cầu người dùng](sources/2026-12-12-fitness-project-request.md).
- [Product brief](product-brief.md) và [plan](../specs/0003-fitness-website.plan.md).
