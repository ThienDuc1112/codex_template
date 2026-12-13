---
type: Design brief
title: "Dino Fitness — định hướng website"
description: "Cấu trúc nội dung và giao diện đề xuất, tách khỏi nhận diện thương hiệu chưa được xác nhận."
generated: { by: codex, at: 2026-12-12 }
status: draft
---
# Dino Fitness — định hướng website

Mục tiêu đề xuất là giúp khách hiểu phòng tập và dễ yêu cầu tư vấn trên điện thoại. Đây là định hướng thiết kế mới, không phải bản sao hay kết luận về giao diện fanpage. Chưa xác minh được ảnh, màu và nội dung tại đường dẫn được cung cấp.

Tài liệu này tập trung phần công khai. Bản đầu còn có khu vực nhân viên theo [spec 0004](../specs/0004-member-management.md) và [plan màn hình](../specs/0004-member-management.plan.md); dùng bố cục vận hành rõ ràng, không cần dashboard thống kê hoặc portal hội viên.

## Luồng trang chủ đề xuất

1. Header: tên/logo Dino Fitness, điều hướng các mục, nút “Nhận tư vấn”.
2. Hero: tên thương hiệu, giá trị đã được xác nhận, ảnh thật khi có và một CTA chính.
3. Giới thiệu: không gian, cơ sở và điểm khác biệt có nguồn.
4. Dịch vụ/gói tập: chỉ hiển thị các mục đã được xác nhận, giá và điều kiện rõ ràng nếu công bố.
5. Không gian/đội ngũ: ảnh thật, mô tả và hồ sơ khi có dữ liệu; có thể bỏ mục chưa sẵn sàng.
6. FAQ: câu hỏi về trải nghiệm và liên hệ, câu trả lời do chủ dự án xác nhận.
7. Liên hệ: form yêu cầu tư vấn, thông tin cơ sở khi có và liên kết Facebook do người dùng cung cấp.
8. Footer: thông tin thương hiệu, quyền riêng tư và kênh liên hệ đã xác nhận.

Các mục này là phân đoạn nội dung, chưa mặc định cần nhiều route hay CMS. Quy mô trang cuối cùng được chốt cùng spec.

## Hướng thị giác đề xuất

- Cảm giác mạnh mẽ, rõ ràng và tập trung vào không gian tập; bố cục thoáng, chữ tiêu đề lớn vừa đủ.
- Nền trung tính đậm/sáng, một màu nhấn cho CTA; mã màu và font chờ nhận diện chính thức, không mặc định màu của fanpage.
- Ảnh chất lượng tốt, bố cục đọc được khi thiếu ảnh. Logo và ảnh sử dụng cần được chủ dự án cung cấp/xác nhận.
- Tránh số liệu hội viên, hứa hẹn giảm cân, ảnh trước/sau và đánh giá khi chưa có bằng chứng.

## Trải nghiệm và trạng thái

- Điều hướng dễ thao tác ở màn hình nhỏ, không tràn ngang; nút liên hệ không che nội dung.
- Có focus bàn phím, label, alt text phù hợp và hỗ trợ giảm chuyển động.
- Form thể hiện lỗi theo trường, đang gửi, thành công khi backend xác nhận và lỗi có thể thử lại; không xóa nội dung khi gửi lỗi.
- Preview dùng nhãn “Nội dung chờ xác nhận” nếu cần. Trước khi xuất bản, thay hoặc bỏ mọi placeholder.
- Không tạo số điện thoại, bản đồ, địa chỉ hay đường dẫn Zalo giả để hoàn thiện giao diện.

## Đề xuất từ UI UX Pro Max — chưa phải nhận diện đã duyệt

Đã chạy skill cho `gym fitness landing` và rà kết quả theo phạm vi website giới thiệu. Đề xuất sử dụng khối nội dung có thứ bậc rõ ràng, ảnh không gian làm điểm nhấn khi có dữ liệu và CTA “Nhận tư vấn”. Không tự thêm tracking buổi tập, gamification hoặc đánh giá giả theo mẫu app hội viên.

| Thành phần | Phương án tham khảo từ kết quả đã rà |
|---|---|
| Bố cục | Hero → nội dung/dịch vụ đã xác nhận → không gian/đội ngũ khi có → FAQ → tư vấn |
| Phong cách | Vibrant & Block-based ở mức tiết chế; khối rõ, khoảng trống đủ rộng, chuyển động nhẹ |
| Nền / chữ | `#1F2937` / `#F8FAFC`; cần kiểm tra tương phản trên giao diện thực tế |
| Màu chính / chữ trên màu chính | `#F97316` / `#0F172A`; chỉ là bảng màu ứng viên, chưa xác nhận thương hiệu |
| Màu phụ | `#FB923C`; không cần dùng thêm màu CTA xanh từ kết quả máy để tránh quá nhiều màu nhấn |
| Chữ | Barlow Condensed cho tiêu đề, Barlow cho nội dung là ứng viên; kiểm tra đủ dấu tiếng Việt và tính dễ đọc trước khi chọn |
| Form lỗi | Tóm tắt lỗi ở đầu form có thể nhận focus, liên kết tới trường sai; đồng thời giữ lỗi theo trường và nội dung đã nhập |

Bootstrap đã có CSS cho trang phát triển: nền tối, nhấn cam và hình khối tạ trang trí bằng CSS, dùng font fallback cục bộ. Đây chưa phải nhận diện chính thức hoặc ảnh cơ sở. React đã khởi tạo; không dùng Server Functions vì backend là Spring Boot. Nội dung kinh doanh và nhận diện cuối cùng vẫn cần xác nhận.

## Sources

- [Product brief](product-brief.md), [spec bản nháp](../specs/0003-fitness-website.md).
- [Fanpage được chỉ định](https://www.facebook.com/dinofitnessvn); chưa đọc được nội dung, xem [ghi chú nghiên cứu](research/2026-12-12-dino-fitness-reference.md).
- [Nghiên cứu skill frontend](research/2026-12-12-frontend-skills.md), [hướng dẫn sử dụng](frontend-skill-guide.md) và [ADR 0011](adr/0011-fitness-frontend-skill.md).
