# Dino Fitness frontend

Frontend React/TypeScript/Vite đã có trang bootstrap Dino Fitness và kiểm tra kết nối backend thật. Đã có form tư vấn và khu vực nhân viên cho hồ sơ, gói/kỳ đăng ký và tư vấn.

- Đọc `../docs/website-direction.md` và `../specs/0003-fitness-website.md` trước khi tạo giao diện.
- Với khu vực nhân viên, đọc spec/plan 0004 và API nháp; thiết kế login/mất phiên, danh sách rỗng, lỗi và conflict. Không tạo portal hội viên, payment hoặc chức năng ngoài phạm vi đã xác nhận.
- Khi thiết kế trang/component hoặc rà UI, đọc và dùng `../.agents/skills/ui-ux-pro-max/SKILL.md` theo `../docs/frontend-skill-guide.md`. Chọn truy vấn fitness và `--stack react`; kết quả là đề xuất, không tự thêm chức năng app hội viên, đổi backend hoặc áp đặt thư viện.
- Nội dung khách truy cập dùng tiếng Việt. Đặt tên mã theo thuật ngữ nghiệp vụ đã thống nhất.
- Thiết kế ưu tiên điện thoại, có điều hướng bàn phím, label cho form và tương phản dễ đọc. Tránh chuyển động cản trở việc xem nội dung.
- Dùng logo/ảnh thật và thông tin được xác nhận. Trong bản xem trước, đánh dấu nội dung chưa có dữ liệu; không trình bày giá, kết quả tập luyện hoặc đánh giá giả như thông tin thật.
- Tách phần gọi API khỏi component hiển thị. Tham chiếu hợp đồng tại `../contracts/`.
- Form có trạng thái đang gửi, thành công và lỗi. Chỉ báo đã tiếp nhận khi backend xác nhận lưu thành công; dữ liệu mẫu không được giả lập trạng thái thành công thật.
- Dùng TypeScript/Vite theo ADR 0012, dependencies ghim trong package.json/lockfile. Chưa cần thư viện UI, router hoặc state management cho trang bootstrap; thêm khi tính năng yêu cầu.
- Chạy `npm run check` (tests + typecheck + build); E2E bằng `npm run test:e2e` cần backend JAR và database local. Không bỏ qua trạng thái lỗi/timeout để làm test xanh.
