---
type: Product brief
title: "Dino Fitness — định hướng sản phẩm"
description: "Phạm vi đề xuất và các thông tin còn thiếu trước khi triển khai website fitness."
generated: { by: codex, at: 2026-12-12 }
status: draft
---
# Dino Fitness — định hướng sản phẩm

Thương hiệu sử dụng là **Dino Fitness**, theo xác nhận của người dùng. Website dùng tiếng Việt, phục vụ người đang tìm hiểu phòng tập và muốn liên hệ tư vấn. Spring Boot phụ trách backend, ReactJS phụ trách frontend theo yêu cầu đã xác nhận.

## Phạm vi bản đầu đã được chọn

Người dùng chọn **giới thiệu + tư vấn + quản lý hội viên**. Nhân viên quản lý hồ sơ và thời hạn gói tập; hội viên chưa cần tài khoản. Đây là xác nhận phạm vi, không đồng nghĩa đã duyệt mọi trường dữ liệu, quy tắc hoặc công cụ đang đề xuất.

- Giới thiệu Dino Fitness, không gian tập và thông tin kinh doanh đã xác nhận.
- Trình bày dịch vụ, đội ngũ và gói tập khi có dữ liệu chính thức; không mặc định cơ sở có PT, lớp nhóm hoặc dịch vụ cụ thể nào.
- Một hành động chính: gửi yêu cầu tư vấn; đường dẫn Facebook tham khảo là kênh phụ.
- Form tối thiểu đề xuất: họ tên, số điện thoại liên hệ, nhu cầu tùy chọn và xác nhận đồng ý được liên hệ. Chi tiết dữ liệu cần chốt trước khi code.
- Khu vực nhân viên có đăng nhập, danh sách/chi tiết tư vấn, hồ sơ hội viên, gói tập và đăng ký/gia hạn/hủy kỳ. Chi tiết là đề xuất tại [spec 0004](../specs/0004-member-management.md).

Đọc [build readiness](build-readiness.md) để biết điều kiện chốt trước bootstrap, các quyết định mở và yêu cầu nội dung trước phát hành.

## Chưa thuộc MVP đề xuất

Tài khoản hội viên, thanh toán, mua gói trực tuyến, lịch lớp thời gian thực, đặt buổi PT, quản trị nội dung và theo dõi sức khỏe. Chỉ mở rộng khi có yêu cầu và spec riêng.

## Thông tin cần bổ sung trước triển khai

| Nhóm | Cần xác nhận |
|---|---|
| Nhận diện | Logo gốc, màu, font và quyền dùng ảnh |
| Kinh doanh | Cơ sở, địa chỉ, giờ mở cửa, hotline, dịch vụ, gói tập và giá |
| Nội dung | Ảnh không gian, mô tả, hồ sơ huấn luyện viên, đánh giá có thật và được phép dùng |
| Tiếp nhận tư vấn | Ai nhận/xử lý, dữ liệu cần thu, thời gian lưu và kênh liên hệ |
| Quản lý hội viên | Trường dữ liệu, quy tắc thời hạn/gia hạn, tài khoản nhân viên và phân quyền |
| Kỹ thuật | Review ADR 0012; exact versions, triển khai và nhu cầu SEO |

## Sources

- [Yêu cầu ban đầu](sources/2026-12-12-fitness-project-request.md).
- Người dùng xác nhận trong phiên làm việc: “Dùng thương hiệu Dino Fitness”.
- [Yêu cầu chuẩn bị build và phạm vi đã chọn](sources/2026-12-12-build-scope.md).
- [Ghi chú tham khảo fanpage](research/2026-12-12-dino-fitness-reference.md); nội dung fanpage chưa xác minh được.
