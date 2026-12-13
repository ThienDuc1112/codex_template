---
type: Guide
title: "Chuẩn bị bắt đầu build Dino Fitness"
description: "Điểm vào kế hoạch triển khai, quyết định mở và tiêu chí sẵn sàng cho từng giai đoạn."
generated: { by: codex, at: 2026-12-12 }
status: draft
---
# Chuẩn bị bắt đầu build Dino Fitness

Phạm vi bản đầu: **giới thiệu + tư vấn + quản lý hội viên**. Nhân viên quản lý hồ sơ và thời hạn, hội viên không có tài khoản. B01–B07 đã có implementation/test local; B08 có E2E và còn rà nội dung chính thức, B09 production chưa thực hiện. Xem [hướng dẫn chạy](local-development.md) và [ADR 0013](adr/0013-fitness-operations.md).

## Bộ tài liệu triển khai

| Tài liệu | Dùng để làm gì? |
|---|---|
| [Spec 0003](../specs/0003-fitness-website.md) | Website công khai và tiếp nhận tư vấn |
| [Plan 0003](../specs/0003-fitness-website.plan.md) | Thứ tự build toàn sản phẩm, công việc và quan hệ phụ thuộc |
| [Spec 0004](../specs/0004-member-management.md) | Người dùng, quyền và quản lý hội viên |
| [Plan 0004](../specs/0004-member-management.plan.md) | Mô hình dữ liệu, xử lý nghiệp vụ và ma trận kiểm thử |
| [Hợp đồng API nháp](../contracts/fitness-api.md) | Request/response, quyền truy cập và lỗi để hai phần làm cùng nhau |
| [ADR 0012](adr/0012-build-foundation.md) | Nền tảng đã chọn cho bootstrap; login và triển khai còn ở bước tiếp theo |
| [Website direction](website-direction.md) | Giao diện công khai và tiêu chí thiết kế |

## Quyết định mở và thời điểm cần chốt

| Quyết định | Trước bước nào? | Cách xử lý khi chưa có |
|---|---|---|
| Duyệt specs/plan và phạm vi người sử dụng | Triển khai chức năng tương ứng | Giữ tài liệu draft; không coi sự im lặng là chấp thuận |
| ADR 0012, exact versions, base package và công cụ build | Bootstrap | Chọn bản tương thích từ nguồn chính thức và ghi vào file khi khởi tạo |
| Quy tắc gói: ngày bắt đầu/kết thúc, gia hạn, trùng kỳ | Viết nghiệp vụ gói hội viên | Dùng phương án minh họa trong plan để review, không mặc định là chính sách phòng tập |
| Cấp tài khoản, quyền, khôi phục truy cập | Xây/xuất bản phần riêng tư | Không public signup, tài khoản chung hoặc mật khẩu trong repository |
| Ai xem/xử lý tư vấn; dữ liệu cần giữ và thời gian giữ | Gửi nhận dữ liệu thật | Dùng dữ liệu giả trong dev; không đưa số liên hệ thật vào fixture |
| Logo, ảnh, dịch vụ, giá, hotline, địa chỉ, giờ hoạt động | Phát hành nội dung công khai | Preview có nhãn thiếu nội dung; production bỏ mục chưa được xác nhận |
| Domain, hosting, secrets, backup, người vận hành | Deploy staging/production | Chưa tạo cấu hình gắn với một nhà cung cấp cụ thể |

## Nội dung cần cung cấp

- Logo gốc và quyền dùng ảnh; nhận diện nếu có.
- Danh sách dịch vụ/gói thật, mô tả, thời hạn và giá nếu công bố.
- Hotline, địa chỉ, giờ mở cửa và các kênh liên hệ đã xác nhận.
- Quy tắc hội viên, quy trình tư vấn, nhân sự chịu trách nhiệm vận hành.

Không cần nội dung thương hiệu hoàn chỉnh để khởi tạo kỹ thuật sau khi được yêu cầu code; nhưng nội dung thiếu phải được nhận diện rõ và không được xuất bản như dữ kiện thật.

## Tiêu chí trước khi bootstrap

- [ ] Người dùng đã yêu cầu bắt đầu triển khai và đã review phương án liên quan.
- [ ] Java, Node và công cụ build được chốt với version cụ thể; kiểm tra trên máy và CI.
- [ ] Phương án lưu dữ liệu, xác thực và môi trường local đã được review.
- [ ] Có hợp đồng API đủ rõ để frontend và backend cùng làm.
- [ ] Test dữ liệu giả, cách chạy và tiêu chí hoàn thành của bước đầu đã rõ.

## Tiêu chí trước khi phát hành sản phẩm thực

- [ ] Các acceptance scenarios của specs 0003–0004 có kiểm tra và bằng chứng chạy.
- [ ] Không truy cập được dữ liệu riêng tư khi chưa đăng nhập hoặc không có quyền.
- [ ] Luồng tư vấn phân biệt đúng lỗi và lưu thành công; thao tác hội viên không ghi dữ liệu sai/lặp do concurrency.
- [ ] Các màn hình riêng tư có trạng thái loading, empty, lỗi, session hết hạn và điều hướng bàn phím.
- [ ] Không còn placeholder thương hiệu; chính sách thông tin liên hệ đã được xác nhận.
- [ ] Secrets ngoài source; log không chứa mật khẩu, session token hoặc nội dung liên hệ đầy đủ.
- [ ] Kiểm tra migration trên database rỗng, backup/restore trên staging và phương án quay lại bản ứng dụng trước.
- [ ] Có người vận hành biết xem lỗi, xử lý tư vấn và khôi phục tài khoản; môi trường staging không nhận dữ liệu thật ngoài chủ đích.

## Xác minh ở giai đoạn chuẩn bị

Đã có test công cụ, backend integration tests với PostgreSQL, frontend tests/typecheck/build và E2E. Xem lệnh thực tế và điều kiện môi trường ở [local development](local-development.md). Chỉ đánh dấu B01 sau khi các kiểm tra liên quan đạt; việc này không xác nhận các nghiệp vụ chưa xây.

## Sources

- [Product brief](product-brief.md), specs và plans liên kết ở trên.
- [Nguồn kỹ thuật đã xem](research/2026-12-12-build-foundation.md).
