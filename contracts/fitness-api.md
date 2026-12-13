# Dino Fitness — hợp đồng API bản nháp

**Đã triển khai các endpoint dưới đây**, trừ nơi ghi rõ quy trình vận hành. Đây là hợp đồng Markdown cho implementation hiện tại; OpenAPI riêng đã có cho health. Phạm vi: [spec 0003](../specs/0003-fitness-website.md), [spec 0004](../specs/0004-member-management.md). Quy tắc nghiệp vụ/data model chi tiết ở [plan 0004](../specs/0004-member-management.plan.md).

## Quy ước đề xuất

- Base path `/api/v1`; JSON UTF-8. ID dạng UUID opaque; mã hội viên hiển thị riêng.
- Timestamp UTC ISO 8601; ngày hiệu lực `YYYY-MM-DD`. Server tính trạng thái theo timezone nghiệp vụ đã chốt.
- List trả `items`, `page`, `size`, `totalElements`; page từ 0, size mặc định 20, tối đa 100, sắp xếp ổn định bằng createdAt và id. Không hỗ trợ sort tùy ý; server dùng thứ tự cố định.
- Lỗi trả `code`, `message` tiếng Việt, `fieldErrors` gồm field/message nếu có; không echo credential hoặc toàn bộ request. Lỗi validation 400, chưa login 401, quyền/CSRF không hợp lệ 403, không tìm thấy 404, version/xung đột nghiệp vụ 409, quá nhiều request 429, lỗi hệ thống 500/503.
- Header/request logging không chứa token, cookie hoặc payload liên hệ. Phản hồi private không cache tại trình duyệt/proxy dùng chung.

## Xác thực và CSRF

Phương án trong [ADR 0012](../docs/adr/0012-build-foundation.md): session ở server, cookie session HttpOnly, Secure khi HTTPS và SameSite=Lax ở topology cùng origin. Frontend lấy CSRF token trước request thay đổi dữ liệu, gửi header `X-CSRF-TOKEN`; response lấy token không được cache. Lấy lại token sau login/logout và xử lý session hết hạn. Không tắt CSRF toàn cục hoặc dùng wildcard credentialed CORS.

| Method / path ứng viên | Quyền | Input / output tối thiểu |
|---|---|---|
| GET `/auth/csrf` | Công khai | Token/header name cho phiên hiện tại; không phải thông tin đăng nhập |
| POST `/auth/login` | Công khai + CSRF | URL-encoded username/password → 200 authenticated=true; GET /auth/me lấy profile; set session cookie; sai thông tin 401 chung chung |
| GET `/auth/me` | Nhân viên | Staff id/displayName; chưa login 401 |
| POST `/auth/logout` | Nhân viên + CSRF | Vô hiệu hóa session và cookie → 204 |

Login không phải public signup. Cấp/khóa/khôi phục tài khoản nằm trong quy trình vận hành cần chốt; chưa có API công khai cho việc này. Session in-memory chỉ phù hợp một instance và sẽ mất khi restart; phương án nhiều instance/persistent sessions cần quyết định riêng.

## API công khai — spec 0003

| Method / path ứng viên | Payload / response | Ghi chú |
|---|---|---|
| GET `/public/site-content` | brandName, introduction và các sections đã xác nhận | Chỉ dữ liệu công khai; không có staff, member hoặc consultation records |
| POST `/public/consultations` | fullName, phone, message tùy chọn, consent, consentVersion, requestId → 201 `{id, status: RECEIVED}` | CSRF, rate limit; chỉ trả 201 sau commit thành công; không phản hồi số điện thoại |

Form tư vấn đề xuất: fullName 1–100; phone 8–15 chữ số sau chuẩn hóa, có thể có một dấu + đầu số, chỉ cho số, một dấu `+` ở đầu và bỏ khoảng trắng/dấu phân cách đã thống nhất; message tối đa 1000; consent phải true. consentVersion phải trùng bản được server hỗ trợ, consentAt do server ghi. Các giới hạn được thực thi tại backend; message không thu dữ liệu sức khỏe hoặc giấy tờ cá nhân.

UI khóa nút khi đang gửi. Timeout không chứng minh request thất bại ở server: requestId UUID được giữ nguyên khi retry, server dùng unique constraint và payload fingerprint để trả lại kết quả tiếp nhận không kèm dữ liệu cá nhân; payload khác cùng key trả 409. Không cho tra cứu nội dung tư vấn bằng requestId công khai. Nội dung form giữ khi lỗi, không giả xác nhận thành công.

## API riêng tư — spec 0004

Mọi endpoint dưới `/staff/` yêu cầu tài khoản nhân viên hoạt động; mọi request ghi cần CSRF. Ẩn nút trên frontend không thay thế kiểm tra backend.

| Method / path ứng viên | Mục đích | Payload/response chính |
|---|---|---|
| GET `/staff/members` | Tìm và phân trang | q, archived, page, size; danh sách tối thiểu id/memberCode/fullName/phone/archived |
| POST `/staff/members` | Tạo hồ sơ | fullName, phone → 201 chi tiết và version |
| GET `/staff/members/{id}` | Xem hồ sơ | Chi tiết hồ sơ/version; các kỳ lấy từ endpoint riêng |
| PATCH `/staff/members/{id}` | Sửa hồ sơ | fullName/phone, version → 200 version mới; bản cũ 409 |
| POST `/staff/members/{id}/archive` | Lưu trữ | reason, version → 200; giữ lịch sử |
| GET `/staff/plans` | Danh sách gói | active, page, size; không tự công bố ra website |
| POST `/staff/plans` | Tạo gói | code, name, durationDays → 201 |
| PATCH `/staff/plans/{id}` | Sửa/ngừng dùng | name/durationDays/active, version → 200; code không sửa trong bản đầu |
| GET `/staff/members/{id}/memberships` | Lịch sử kỳ | List các kỳ, snapshot gói và trạng thái tính tại ngày nghiệp vụ |
| POST `/staff/members/{id}/memberships` | Đăng ký kỳ | planId, startDate, requestId → 201 kỳ mới; endDate server tính |
| POST `/staff/members/{id}/renewals` | Gia hạn | planId, requestId → 201 kỳ mới với ngày server tính |
| POST `/staff/memberships/{id}/cancel` | Hủy kỳ | reason, version → 200 trạng thái đã hủy |
| GET `/staff/consultations` | Xem danh sách tư vấn | status, page, size |
| GET `/staff/consultations/{id}` | Xem nội dung liên hệ | Nội dung gốc, status và version; không public link |
| PATCH `/staff/consultations/{id}` | Đổi trạng thái | status, version → 200; không sửa nội dung gốc |

Validation đề xuất: code gói 1–32, unique; name 1–100; durationDays nguyên 1–3660; lý do hủy/lưu trữ 1–500. Nội dung ghi chú tự do không thu thêm sức khỏe hoặc định danh ngoài phạm vi. Trường không cho sửa phải bị từ chối, không bind trực tiếp entity từ payload.

## Gửi lại request và xung đột

`requestId` do client tạo cho một hành động đăng ký/gia hạn, giữ nguyên khi retry. Server lưu operation type và payload fingerprint cùng kết quả theo memberId/requestId; cùng key/payload trả lại kỳ đã tạo, khác payload/type trả 409. Đăng ký/gia hạn/hủy và kiểm tra trùng kỳ nằm trong transaction có khóa theo hội viên. PATCH dùng version để từ chối cập nhật cũ.

Membership.version được dùng cho thao tác cancel. Các thay đổi liên quan cập nhật và audit cùng transaction. Lỗi hệ thống rollback toàn bộ, không tạo success giả hoặc audit thành công rời rạc.

## Kiểm tra hợp đồng trước khi code

- Chốt payload, validation, enum và mã lỗi; tạo OpenAPI từ hợp đồng được duyệt, không coi Markdown này là API đã hoạt động.
- Kiểm tra public response không lộ dữ liệu riêng tư; private endpoint bị chặn khi chưa login, hết hạn phiên hoặc CSRF sai.
- Test pagination ổn định, conflict, replay, ngày biên và lỗi lưu theo ma trận trong plans.
- Chốt rate limit, session timeout, tài khoản vận hành và retention; không bật endpoint ghi dữ liệu thật trước khi chốt.
