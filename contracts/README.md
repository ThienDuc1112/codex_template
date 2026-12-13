# Hợp đồng API Dino Fitness

Vị trí thống nhất giao tiếp giữa ReactJS và Spring Boot. Đã có [OpenAPI health](bootstrap-health.openapi.yaml) cho endpoint bootstrap hoạt động; đã có API nghiệp vụ theo fitness-api.md, chưa có mã sinh tự động.

Đã có [hợp đồng API Markdown](fitness-api.md) cho implementation: public content/tư vấn, session/CSRF và API riêng tư cho nhân viên. Phạm vi hội viên ở [spec 0004](../specs/0004-member-management.md); các path trong hợp đồng đã được controller thực thi và integration tests kiểm tra.

Khi triển khai, bổ sung hợp đồng dựa trên FR trong [spec fitness](../specs/0003-fitness-website.md), gồm:

- Nội dung phòng tập đã được xác nhận và cấu trúc phản hồi.
- Dữ liệu yêu cầu tư vấn: trường bắt buộc/tùy chọn, giới hạn độ dài và validation.
- Kết quả tiếp nhận, lỗi theo trường, lỗi hệ thống và cách giao diện xử lý.
- Quy tắc tương thích, quyền truy cập và bảo vệ thông tin liên hệ.

Backend và frontend cập nhật hợp đồng cùng thay đổi liên quan. Chỉ thêm endpoint sau khi chốt chức năng; tài liệu này không mô tả API đang chạy.
