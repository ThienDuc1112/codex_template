---
type: Architecture Decision Record
title: "Triển khai nghiệp vụ fitness bằng transaction và SQL rõ ràng"
description: "Nền tảng ứng dụng sau bootstrap, persistence bằng JdbcTemplate, session auth và vận hành tài khoản."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Triển khai nghiệp vụ fitness bằng transaction và SQL rõ ràng

Người dùng yêu cầu triển khai phần còn lại theo plans 0003–0004 và cung cấp ảnh CLB. Giữ Java 21/Spring Boot 4.2.0, Maven Wrapper, React/TypeScript/Vite, PostgreSQL/Flyway và cùng origin từ ADR 0012. ADR này thay thế ADR 0012 về nền tảng hiện hành; thay lựa chọn persistence JPA bằng JdbcTemplate cho các nghiệp vụ đang triển khai để thể hiện rõ khóa theo hội viên, replay, version và snapshot ngay trong SQL. Không thêm dependency runtime mới.

## Quyết định triển khai

- SQL/data access trong service theo nghiệp vụ, controller chỉ nhận DTO đã validate. Transaction bao trùm dữ liệu và audit; không bind JSON trực tiếp vào entity/database.
- Mọi đăng ký/gia hạn/hủy khóa hàng hội viên trước kiểm tra/ghi. Một requestId dùng lại với cùng payload trả cùng kỳ; payload khác trả conflict. Version bảo vệ cập nhật hồ sơ/gói/tư vấn từ dữ liệu cũ.
- Ngày hiệu lực gồm hai đầu, dùng clock `Asia/Ho_Chi_Minh`; gia hạn tạo kỳ mới. Snapshot tên/mã/thời lượng gói bảo toàn lịch sử.
- Spring Security form login với **application/x-www-form-urlencoded** tại API login, session server-side, cookie HttpOnly/SameSite=Lax, CSRF bật. Frontend lấy token trước request ghi và sau login/logout thông qua lần lấy token tiếp theo. Không dùng localStorage cho credential hoặc PII.
- Tài khoản staff lưu BCrypt trong PostgreSQL. Cấp tài khoản khi operator chủ động bật STAFF_BOOTSTRAP_ENABLED và cung cấp username/name/password qua env; không có tài khoản mặc định trong source. Tài khoản tồn tại không bị reset khi restart. Khóa enabled=false có hiệu lực từ request tiếp theo dù còn session.
- Session idle 30 phút, rate limit đơn instance: 20 login và 10 tư vấn/phút/IP; bucket có giới hạn bộ nhớ. Không tin X-Forwarded-For từ client; deployment có proxy cần cấu hình/trust chain riêng.
- Public content chỉ có thông tin chung và hai ảnh người dùng cung cấp. Không seed gói/giá/dịch vụ hoặc hồ sơ thật; poster ưu đãi cũ được đánh dấu tư liệu, không phải báo giá.

## Consequences

JPA vẫn có trong dependency nền do Initializr tạo nhưng không quản lý dữ liệu nghiệp vụ hiện tại; có thể bỏ trong refactor riêng khi không còn cần. Cần giữ SQL aliases/payload contracts đồng bộ. Tất cả đường ghi gói phải đi qua service để tuân thủ khóa/trùng kỳ.

API không cung cấp quản trị tài khoản công khai hoặc nhiều cấp quyền. Người vận hành có DB access chịu trách nhiệm cấp/khóa/khôi phục; production cần chính sách retention, backup và khôi phục tài khoản được CLB xác nhận. Đang triển khai local/staging, không publish production trong phiên này.

## Sources

- [Plan nghiệp vụ](../../specs/0004-member-management.plan.md), [API](../../contracts/fitness-api.md).
- [Spring Security username/password](https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/index.html), [CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html).
- [ADR 0012](0012-build-foundation.md), [nguồn ảnh](../sources/2026-12-12-club-images.md).
