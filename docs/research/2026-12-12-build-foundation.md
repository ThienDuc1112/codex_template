---
type: Research note
title: "Nguồn kỹ thuật để chuẩn bị bootstrap"
description: "Nguồn chính thức đã kiểm tra và giới hạn của các lựa chọn nền tảng đang đề xuất."
generated: { by: codex, at: 2026-12-12 }
status: draft
---
# Nguồn kỹ thuật để chuẩn bị bootstrap

Đã đọc các nguồn chính thức dưới đây khi chuẩn bị kế hoạch. Chưa cài phiên bản nào; thông tin trên trang latest không phải lockfile cho dự án.

| Nguồn | Điều được kiểm tra | Hệ quả cho plan |
|---|---|---|
| [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html) | Java và build tools có ràng buộc tương thích theo phiên bản Spring Boot | Khi bootstrap chọn version cụ thể, kiểm tra Java 21 và Maven Wrapper tương thích; không dùng chữ latest trong manifest |
| [Vite guide](https://vite.dev/guide/) | Vite có dev server và bước build assets frontend | Đề xuất cho React frontend riêng; phải kiểm tra yêu cầu Node của version được chọn |
| [Spring Security session management](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html) | Xác thực và khôi phục security context cần được cấu hình đúng | Kế hoạch dùng server session cần kiểm tra login, request tiếp theo, logout và session hết hạn |
| [Spring Security CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html) | Có bảo vệ mặc định cho unsafe methods; SPA cần thiết kế vòng đời CSRF token | Hợp đồng API phải quy định lấy token, gửi token và làm mới sau login/logout |
| [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) | Database hỗ trợ not-null, unique, check và foreign keys | Đề xuất dùng constraints và transaction để bảo vệ quan hệ hội viên/gói, không chỉ validate ở UI |

Java 21, PostgreSQL, Flyway, TypeScript và các thư viện kiểm thử trong [ADR 0012](../adr/0012-build-foundation.md) là lựa chọn thiết kế đang đề xuất, không phải kết luận rằng các nguồn bắt buộc sử dụng chúng. Exact versions, deployment và chính sách dữ liệu vẫn chưa được quyết định.
