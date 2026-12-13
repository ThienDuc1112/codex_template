---
type: Plan
title: "Plan 0004: quản lý hội viên và dữ liệu vận hành"
description: "Mô hình dữ liệu, quy tắc đề xuất, giao diện nhân viên và ma trận kiểm thử."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Plan 0004: quản lý hội viên và dữ liệu vận hành

Đã triển khai migration V2, services/controller, UI và tests theo các quy tắc dưới đây. Data access dùng JdbcTemplate với transaction theo ADR 0013. Nhân viên quản lý hồ sơ và thời hạn; hội viên không có tài khoản theo xác nhận của người dùng. Tham chiếu FR trong file này thuộc [spec 0004](0004-member-management.md), trừ chỗ ghi rõ spec khác.

## Mô hình dữ liệu đề xuất

| Thực thể | Trường tối thiểu dự kiến | Ràng buộc |
|---|---|---|
| StaffAccount | id, username, displayName, passwordHash, enabled | Username unique; không lưu mật khẩu thô; không public signup |
| Member | id, memberCode, fullName, phone, archivedAt, archiveReason, version | Mã hội viên unique do server cấp; tên 1–100, liên hệ 8–20 ký tự sau chuẩn hóa |
| MembershipPlan | id, code, name, durationDays, active, version | Code unique; thời lượng nguyên dương; không xóa gói đã dùng |
| Membership | id, memberId, planId, planCode/name/duration snapshot, startDate, endDate, cancelledAt, cancelReason, requestId, operationType, payloadFingerprint, version | Foreign keys; end >= start; unique(memberId, requestId); kiểm tra trùng kỳ trong transaction |
| ConsultationRequest | id, fullName, phone, message, consentVersion, consentAt, status, requestId, payloadFingerprint, version | Từ spec 0003; trạng thái NEW, CONTACTED, CLOSED; requestId unique để replay; giữ nội dung gốc |
| AuditEvent | id, actorId, action, entityType/id, timestamp, changedFieldNames, reason | Append-only; không chứa password/session hoặc sao chép số liên hệ vào log |

Không thu ngày sinh, căn cước, sức khỏe, ảnh nhận diện hoặc địa chỉ nhà trong bản đầu. Số điện thoại không dùng làm mã định danh và chưa áp unique vì có thể dùng chung; UI cảnh báo hồ sơ nghi trùng để nhân viên review, không tự gộp/xóa.

Các bảng nghiệp vụ có createdAt/updatedAt; timestamp lưu theo UTC. Ngày hiệu lực dùng kiểu date, tính theo timezone nghiệp vụ đề xuất `Asia/Ho_Chi_Minh`. Base package và mapping kiểu dữ liệu cụ thể chốt khi bootstrap.

```mermaid
erDiagram
    MEMBER ||--o{ MEMBERSHIP : "có các kỳ đăng ký"
    MEMBERSHIP_PLAN ||--o{ MEMBERSHIP : "được tham chiếu và chụp nội dung"
    STAFF_ACCOUNT ||--o{ AUDIT_EVENT : "thực hiện"
```

ConsultationRequest độc lập với Member; chưa tự chuyển người hỏi tư vấn thành hội viên. Việc tạo hồ sơ là thao tác nhân viên, không tự kích hoạt gói khi khách gửi form.

## Quy tắc cần review trước khi viết nghiệp vụ gói

1. Thời hạn là số ngày, ngày bắt đầu và kết thúc đều được tính. Đề xuất `endDate = startDate + durationDays - 1`; staff không tự nhập endDate. Gói theo tháng lịch chưa thuộc phương án này.
2. Trạng thái đọc được tính từ ngày nghiệp vụ: UPCOMING nếu chưa tới startDate; ACTIVE nếu trong khoảng gồm hai đầu; EXPIRED khi quá endDate; CANCELLED ưu tiên khi đã hủy. Không cần cron để sửa trạng thái từng đêm.
3. Một hội viên không có hai kỳ chưa hủy chồng ngày. Gia hạn tạo kỳ mới sau endDate lớn nhất của các kỳ chưa hủy; nếu kỳ cũ đã hết hạn, bắt đầu từ hôm nay. Không sửa endDate của kỳ cũ để giả lập gia hạn.
4. Snapshot tên/mã/thời lượng gói ở thời điểm đăng ký; sửa gói sau này không thay đổi lịch sử kỳ cũ.
5. Hồ sơ archived không nhận kỳ mới. Hủy cần lý do; không hard-delete lịch sử. Việc hủy không đồng nghĩa hoàn tiền.
6. Server xác thực mọi thao tác. Khóa theo hội viên trong transaction để kiểm tra/tạo kỳ; optimistic version cho cập nhật hồ sơ/gói/trạng thái tư vấn. Request lặp cùng requestId và payload trả cùng kết quả; payload khác với requestId cũ trả conflict.
7. Audit cùng transaction với thay đổi nghiệp vụ; không ghi thành công nếu transaction rollback.

## Màn hình đề xuất

| Route ứng viên | Chức năng | Trạng thái phải thiết kế |
|---|---|---|
| `/staff/login` | Đăng nhập nhân viên | Sai thông tin, đang gửi, bị giới hạn thử đăng nhập |
| `/staff/members` | Danh sách, tìm kiếm, phân trang, tạo hồ sơ | Loading, empty, lỗi, tạo/sửa sai trường |
| `/staff/members/:id` | Hồ sơ, lịch sử kỳ, đăng ký/gia hạn/hủy, lưu trữ | Conflict dữ liệu cũ, xác nhận thao tác, ngày biên |
| `/staff/plans` | Tạo/sửa/ngừng dùng gói | Mã trùng, thời lượng sai, gói đã có lịch sử |
| `/staff/consultations` | Danh sách, chi tiết, trạng thái xử lý | Empty, lỗi tải, xung đột cập nhật |

Không cần dashboard số liệu trong bản đầu. UI dùng bảng rõ ràng trên desktop và bố cục đọc được trên điện thoại. Đọc UI UX Pro Max cho UX form/bảng; không bê phong cách marketing lên màn hình vận hành nếu làm khó đọc.

## Ma trận kiểm thử theo FR

| Kịch bản | FR | Kiểm tra dự kiến |
|---|---|---|
| Khách gọi trực tiếp API private và mở route nhân viên | 001, 013 | Integration: 401 không trả dữ liệu; UI chuyển tới login |
| Login đúng/sai, cookie, request tiếp theo, logout, timeout, CSRF thiếu/sai | 001–002, 013 | Security integration; session cũ không dùng lại được, lỗi không lộ bí mật |
| Tạo/xem/sửa hồ sơ; validate; mã unique; tìm và chuyển trang | 003–005 | API + database tạm; frontend test form và danh sách rỗng |
| Cập nhật từ version cũ | 009 | Hai request cùng version: một thành công, một 409; không ghi đè |
| Lưu trữ và cố tạo kỳ mới | 003, 007 | API: giữ lịch sử, từ chối đăng ký mới |
| Tạo/sửa/ngừng gói và xem kỳ đã đăng ký trước đó | 006 | API: snapshot cũ giữ nguyên, gói inactive không được chọn cho kỳ mới |
| Đầu/cuối ngày hiệu lực, kỳ tương lai, hết hạn, đã hủy | 007–008 | Service với clock cố định; không phụ thuộc ngày chạy CI |
| Gia hạn kỳ còn hạn/hết hạn, ngày sai, kỳ chồng | 007–008 | Service + integration ràng buộc thực tế |
| Gửi lặp và hai transaction đăng ký đồng thời | 009 | Integration PostgreSQL: tối đa một kỳ hợp lệ cho cùng thao tác/xung đột |
| Tư vấn NEW → CONTACTED → CLOSED, version cũ | 010 | API: giữ nguyên nội dung khách; conflict trả 409 |
| Audit thành công và rollback | 011, 013 | Database: actor/thời điểm đúng, không lưu bí mật hoặc sự kiện thành công giả |
| UI loading/lỗi/empty/mất phiên, bàn phím | 012 | Component tests + E2E nhân viên; không báo thành công khi API lỗi |

Acceptance scenarios về một hành vi có thể có nhiều case test; mỗi scenario phải có tên kiểm tra rõ và link FR, không chỉ đếm test.

## Vận hành cần chuẩn bị

Cấp tài khoản bằng luồng quản trị ngoài public API, không seed credential cố định. Chốt người cấp/khóa/khôi phục và thời hạn session trước bước auth; tài khoản bị khóa phải mất quyền trên request tiếp theo dù đã có session. B04 kiểm tra trường hợp này bên cạnh logout/timeout. Dữ liệu dev/staging là giả. Trước production: thử backup/restore, xác nhận thời gian lưu dữ liệu và người xử lý tư vấn. Chưa thêm export, bulk import hay hard-delete qua giao diện.

Thứ tự thực hiện và phụ thuộc: [plan tổng 0003](0003-fitness-website.plan.md). Giao tiếp: [API nháp](../contracts/fitness-api.md). Database/auth/tooling: [ADR 0013](../docs/adr/0013-fitness-operations.md).
