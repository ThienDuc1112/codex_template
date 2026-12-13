# Dino Fitness

Website tiếng Việt dùng **Spring Boot + React/TypeScript + PostgreSQL**. Đã có trang CLB với hai ảnh người dùng cung cấp, form tư vấn lưu thật, đăng nhập nhân viên, hồ sơ hội viên, gói tập, đăng ký/gia hạn/hủy kỳ và xử lý tư vấn. Chạy local với PostgreSQL, chưa triển khai production.

## Chạy local

Cần **Java 21, Node 26.15.0 và Docker Desktop đang chạy**. Chọn Node theo `.nvmrc`/`.node-version`; Maven Wrapper tự tải Maven 3.10.3. Không dùng Java 17 hoặc Node 20 hiện có trên PATH.

1. Nếu chưa có `.env`, sao chép `.env.example` thành `.env` rồi thay password placeholder. File thật bị Git ignore. Trong workspace đã bootstrap, file local có thể đã được tạo với password ngẫu nhiên; giữ nguyên để dùng database hiện tại.
2. Cài dependencies: `cd frontend` → `npm ci` → trở lại root.
3. Trên Windows, chọn JAVA_HOME/PATH theo [hướng dẫn chạy](docs/local-development.md), rồi chạy từ root:

```powershell
./tools/dev.ps1 -Task database
./tools/dev.ps1 -Task backend
# Mở terminal thứ hai, cấu hình cùng Node/Java rồi chạy:
./tools/dev.ps1 -Task frontend
```

Mở **http://127.0.0.1:5173**. Backend ở http://127.0.0.1:8080, PostgreSQL local ở 127.0.0.1:5433. Giao diện gọi API qua Vite proxy `/api`. Trang chính tại `/`, nhân viên tại `/staff/login`, kiểm tra kết nối tại `/development`. Tài khoản local được cấp bằng env; xem hướng dẫn bên dưới.

Hướng dẫn PowerShell/Linux, biến môi trường, kiểm thử và cách dừng: **[local-development.md](docs/local-development.md)**. `npm run preview` chỉ xem build tĩnh, không có proxy API; dùng `npm run dev` cho full-stack local.

## Truy cập nhân viên

Mở `/staff/login`. Trong workspace này, tài khoản local đã được chuẩn bị trong `.env` bị Git ignore: đọc STAFF_BOOTSTRAP_USERNAME và STAFF_BOOTSTRAP_PASSWORD tại file đó, không đưa mật khẩu lên commit/chat. Ứng dụng không có tài khoản mặc định trong source. Khi clone mới, cấu hình provisioning theo [hướng dẫn local](docs/local-development.md).

Ảnh CLB là hai poster Black Friday do người dùng cung cấp, lưu local. Trang ghi rõ tư liệu/ưu đãi cũ, không coi thông tin giá trong ảnh là giá hiện hành. Dữ liệu có tiền tố E2E là dữ liệu thử, không liên hệ thực tế.

## Kiểm tra

```powershell
./tools/dev.ps1 -Task check
# Sau khi build backend, bật database và cài Chromium:
cd frontend
npx playwright install chromium
cd ..
./tools/dev.ps1 -Task e2e
```

Trên máy có make, `make check` chạy test công cụ, checker repo, Maven verify và frontend tests/build. `make e2e` chạy test trình duyệt, yêu cầu database và DB_PASSWORD từ environment. E2E tự khởi động/dừng backend và Vite, vì vậy các cổng 8080/5173 phải trống. CI có job kiểm tra ứng dụng riêng. `make check-commits` kiểm tra Conventional Commits, không thuộc `make check`.

## Cấu trúc

| Path | Vai trò |
|---|---|
| `backend/` | Spring Boot, security boundary, health, Flyway, PostgreSQL integration tests |
| `frontend/` | React/TypeScript, trang phát triển, API client, unit tests và Playwright |
| `compose.yaml` | PostgreSQL local với volume riêng, chỉ bind loopback |
| `contracts/` | OpenAPI health đã triển khai; hợp đồng nháp cho nghiệp vụ tiếp theo |
| `specs/` | Yêu cầu và plans; 0005 là bootstrap, 0003–0004 là sản phẩm fitness |
| `docs/` | Kiến trúc, workflow, quyết định, hướng dẫn chạy và thay đổi |
| `.agents/skills/` | Skills của Codex, gồm UI UX Pro Max |
| `tools/` | Công cụ repo, commit, log và helper PowerShell |

Bản đầu gồm giới thiệu, tư vấn và **nhân viên quản lý hội viên/thời hạn gói tập**, hội viên chưa có tài khoản. Theo dõi [plan B00–B09](specs/0003-fitness-website.plan.md); production, hosting, retention và nội dung thương mại cuối cùng vẫn chưa được phát hành.

Tham khảo [fanpage được cung cấp](https://www.facebook.com/dinofitnessvn). Hai ảnh đã được tích hợp theo [nguồn](docs/sources/2026-12-12-club-images.md); dữ liệu kinh doanh khác chưa xác minh đầy đủ nên chưa công bố giá/hotline/dịch vụ tự đặt. Đọc [định hướng website](docs/website-direction.md) trước khi thêm nội dung.

Codex đọc `AGENTS.md` và hướng dẫn cục bộ. [Giải thích hệ thống bằng diagram](docs/how-the-system-works.md), [hướng dẫn skill frontend](docs/frontend-skill-guide.md), [lịch sử chuẩn bị](docs/fitness-setup-changes.md).

Skills có sẵn trong repo: nhóm APM giữ nguồn trong manifest/lockfile, UI UX Pro Max giữ trong UPSTREAM.md riêng. MIT license của repo ở [LICENSE](LICENSE); từng skill giữ nguồn/giấy phép upstream.
