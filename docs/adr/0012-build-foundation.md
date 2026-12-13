---
type: Architecture Decision Record
title: "Đề xuất nền tảng triển khai bản đầu Dino Fitness"
description: "Phương án công cụ, dữ liệu và xác thực để review trước khi bootstrap."
generated: { by: codex, at: 2026-12-12 }
status: deprecated
superseded_by: 0013
---
# Đề xuất nền tảng triển khai bản đầu Dino Fitness

Spring Boot và ReactJS đã được chọn ở ADR 0010. Phạm vi mới bổ sung quản lý hội viên, nên cần lưu dữ liệu bền vững, phân quyền và lịch sử cập nhật. Đề xuất một backend dạng modular monolith, một frontend gồm phần công khai và khu vực được bảo vệ; cùng repository và API HTTP/JSON.

## Phương án đề xuất

| Phần | Lựa chọn đề xuất | Lý do |
|---|---|---|
| Backend | Java 21, Spring Boot bản stable tương thích tại lúc bootstrap, Maven Wrapper | Cố định Java và build dễ tái lập trên Windows/CI; Spring quản lý phiên bản thư viện liên quan |
| Frontend | React + TypeScript, Vite, npm lockfile | Kiểm tra kiểu dữ liệu và phát triển frontend riêng; không cần thêm Next.js cho phạm vi hiện tại |
| Dữ liệu | PostgreSQL, migration có phiên bản bằng Flyway | Dữ liệu hội viên, gói và lịch sử có quan hệ; kiểm soát thay đổi schema |
| Persistence | Spring Data JPA, transaction ở application service | Ranh giới lưu dữ liệu rõ; không truy cập persistence từ controller |
| Xác thực | Spring Security, session ở server, cookie HttpOnly, Secure trên HTTPS | Trình duyệt không giữ access token trong localStorage; logout vô hiệu hóa session |
| CSRF | Bảo vệ các request thay đổi dữ liệu; frontend lấy token theo hợp đồng API | Session cookie cần thiết kế CSRF, không tắt toàn cục để làm form chạy được |
| Origin | Một origin ở production, `/api` chuyển tiếp vào backend; proxy dev tương ứng | Giảm cấu hình cookie/CORS; địa chỉ deploy chưa được chọn |
| Backend tests | Spring Boot test và kiểm thử tích hợp PostgreSQL tạm bằng Testcontainers | Kiểm tra đúng constraint và transaction của database dự kiến |
| Frontend tests | Vitest, React Testing Library; Playwright cho luồng xuyên hệ thống | Kiểm tra trạng thái form, quyền truy cập và luồng nghiệp vụ |

Người dùng đã yêu cầu bắt đầu tạo dự án sau bước chuẩn bị. Nền tảng được áp dụng cho bootstrap: Java 21, Spring Boot 4.2.0, Maven Wrapper 3.10.3, Node 26.15.0 LTS, React 19.3.1, TypeScript 7.0.2, Vite 8.4.2 và PostgreSQL 17 image ghim digest. Dependencies test và các version chính xác nằm trong pom.xml/package.json/lockfile. Session login và nghiệp vụ chưa được triển khai; bootstrap chỉ mở health và chặn các API còn lại. Cần Docker khả dụng cho Testcontainers; thiếu Docker phải ghi rõ integration tests chưa chạy, không âm thầm đổi sang H2.

## Considered options

- Monolith theo nghiệp vụ được đề xuất thay vì microservices để một transaction bao phủ thao tác hội viên và gói tập, giảm phần vận hành.
- PostgreSQL được đề xuất thay vì lưu file hoặc database trong bộ nhớ cho dữ liệu vận hành thực tế.
- Session cùng origin được đề xuất thay vì JWT/refresh-token cho bản web đầu tiên. Mobile app hoặc nhiều origin độc lập có thể cần đánh giá lại.
- Chưa chọn thư viện UI hoặc global state manager: bổ sung khi có nhu cầu cụ thể, tránh chốt toàn bộ hệ sinh thái ngay lúc chuẩn bị.

## Consequences

Bootstrap cần kiểm tra Java/Node/build tools và Docker; CI sẽ phải thêm build/test ứng dụng. Không tạo public signup hoặc tài khoản mặc định trong source. Cơ chế cấp và khôi phục tài khoản cần chốt trước khi phát hành phần riêng tư.

Thời hạn session, quy tắc mật khẩu, dữ liệu được thu thập và thời gian lưu vẫn cần xác nhận. Đây là lựa chọn triển khai; các yêu cầu người dùng nằm trong specs 0003–0004, không nằm trong ADR này.

## Sources

- [ADR 0010](0010-spring-boot-react.md).
- [Ghi chú kiểm tra nguồn kỹ thuật](../research/2026-12-12-build-foundation.md).
- [Spring Boot requirements](https://docs.spring.io/spring-boot/system-requirements.html), [Vite guide](https://vite.dev/guide/).
- [Spring Security sessions](https://docs.spring.io/spring-security/reference/servlet/authentication/session-management.html), [CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
