# Dino Fitness backend

Backend dùng Spring Boot 4.2.0/Java 21 với Maven Wrapper, PostgreSQL và Flyway. Đã có API nội dung, tư vấn, session auth và nghiệp vụ hội viên/gói tập. Data access theo ADR 0013.

- Đọc `../specs/0003-fitness-website.plan.md` và `../contracts/README.md` trước khi triển khai.
- Với dữ liệu riêng tư, đọc spec/plan 0004 và `../contracts/fitness-api.md`; kiểm tra quyền tại backend, giữ transaction/audit và từ chối cập nhật version cũ. Nền tảng ADR 0012 đã được áp dụng cho bootstrap; quy tắc nghiệp vụ trong plans vẫn cần review.
- Tổ chức theo nghiệp vụ; mỗi nghiệp vụ tách API, xử lý ứng dụng và truy cập dữ liệu khi thực sự cần. Giữ quy tắc nghiệp vụ ngoài controller.
- Dùng thuật ngữ trong `../GLOSSARY.md`. Backend là nơi xác thực dữ liệu và xác nhận lưu yêu cầu tư vấn thành công.
- Chỉ trả dữ liệu công khai cần thiết. Không đưa thông tin cá nhân hoặc bí mật vào response lỗi và log.
- Dependencies theo ADR 0012 và pom.xml; thêm thư viện ngoài phạm vi đó cần ghi lý do/ADR tương ứng. Không thay integration test PostgreSQL bằng H2.
- Khi có API, mô tả request/response, validation và lỗi trong `../contracts/` trước hoặc cùng thay đổi ứng dụng.
- Chạy `sh mvnw -B -ntp verify` trên Linux hoặc `./mvnw.cmd -B -ntp verify` trên Windows, với Java 21 và Docker. Public health/content/CSRF/login/tư vấn là các ngoại lệ được công bố; API staff yêu cầu role STAFF và request ghi cần CSRF.
