---
type: Guide
title: "Chạy và kiểm tra Dino Fitness trên máy phát triển"
description: "Runtime, biến môi trường, PostgreSQL, backend, frontend và kiểm tra B01."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Chạy và kiểm tra Dino Fitness trên máy phát triển

Đã triển khai bootstrap và nghiệp vụ specs 0003–0004: trang CLB/ảnh local, tư vấn, login nhân viên, hồ sơ/gói/kỳ hội viên và xử lý tư vấn, lưu trong PostgreSQL thật. Chưa triển khai production.

## Runtime

| Thành phần | Phiên bản |
|---|---|
| Java | 21, đặt JAVA_HOME tới JDK 21 |
| Spring Boot | 4.2.0 |
| Maven | Wrapper tải 3.10.3, không bắt buộc cài Maven toàn máy |
| Node | 26.15.0 LTS, theo `.nvmrc` và `.node-version` |
| React / TypeScript / Vite | 19.3.1 / 7.0.2 / 8.4.2 |
| PostgreSQL | 17, image ghim digest trong Compose và integration tests |
| Docker | Docker Desktop chạy Linux containers hoặc Docker Engine trên Linux |

Kiểm tra `java -version`, `node --version` và `docker info` trước khi chạy. Dependencies chính xác được lưu trong pom.xml và package-lock.json; không dùng Node 20 để chạy npm ci của dự án này.

## Chuẩn bị biến môi trường

Sao chép `.env.example` ở root thành `.env`, thay password placeholder. **Không ghi đè `.env` đã tồn tại**; trong workspace này lần bootstrap đã tạo file local bằng password ngẫu nhiên. File thật bị Git ignore.

| Biến | Dùng ở đâu? |
|---|---|
| DB_NAME | Database Compose tạo lần đầu, mặc định dino_fitness |
| DB_USERNAME | User PostgreSQL và backend, mặc định dino_fitness |
| DB_PASSWORD | Password bắt buộc; không có default trong cấu hình runtime |
| DB_PORT | Cổng PostgreSQL host, mặc định 5433 |
| DB_URL | JDBC backend, mặc định jdbc:postgresql://localhost:5433/dino_fitness |
| SERVER_PORT | Backend nếu cần đổi từ 8080; khi đổi cần sửa proxy/E2E tương ứng |

Đổi DB_PORT/DB_NAME cần đổi DB_URL tương ứng. PostgreSQL chỉ đọc credential khởi tạo khi volume rỗng; thay password trong `.env` không tự đổi user của database đã có. Giữ volume khi dừng, không dùng `down -v` trừ khi chủ động muốn xóa dữ liệu local.

Compose đọc root `.env`; Spring Boot không tự đọc file này. Helper PowerShell chỉ nạp các biến DB đã biết chưa có trong environment, không thực thi `.env` như code. Environment đã có được ưu tiên. Không đưa DB_PASSWORD vào biến frontend hoặc source.

## Windows / PowerShell

Chạy từ root, đặt JDK 21 và Node 26 vào environment của mỗi terminal. Ví dụ dưới dùng đường dẫn tượng trưng, thay bằng đường dẫn cài thực tế:

```powershell
$env:JAVA_HOME='C:\path\to\jdk-21'
$nodeRuntime='C:\path\to\node-v26.15.0-win-x64'
$env:PATH="$env:JAVA_HOME\bin;$nodeRuntime;$env:PATH"
npm.cmd ci --prefix frontend
./tools/dev.ps1 -Task database
./tools/dev.ps1 -Task backend
```

Mở terminal thứ hai với Node 26 trên PATH:

```powershell
./tools/dev.ps1 -Task frontend
```

Trong workspace đã bootstrap, Node portable có sẵn tại `.scratch/bootstrap/node-v26.15.0-win-x64`; có thể đặt `$nodeRuntime=(Resolve-Path '.scratch/bootstrap/node-v26.15.0-win-x64').Path`. Thư mục này không được commit và không phải điều kiện bắt buộc khi clone sang máy khác.

Mở **http://127.0.0.1:5173**. Backend: http://127.0.0.1:8080/api/v1/system/health. Giao diện chuyển từ đang kiểm tra sang kết nối khi backend và database trả UP; không có mock success.

## Linux / macOS

Sau khi chọn Java 21/Node 26, từ root:

```sh
# Chỉ source file .env local do chính bạn kiểm soát.
set -a
. ./.env
set +a
npm ci --prefix frontend
docker compose up -d --wait database
cd backend
sh mvnw spring-boot:run
```

Terminal khác chạy `cd frontend && npm run dev`. Database port 5433 chỉ bind 127.0.0.1, frontend dev server cũng chỉ bind loopback.

## Kiểm tra

Trên Windows: `./tools/dev.ps1 -Task check`. Trên máy có make: `make check`. Cần Java/Node đúng version, dependencies npm đã cài và Docker đang chạy. Testcontainers tự tạo PostgreSQL tạm cho backend; không ghi vào database dev hoặc skip test khi Docker thiếu.

Các lệnh riêng:

```sh
python -B -m unittest discover -s tools/tests
python -B tools/check_repo.py
cd backend && sh mvnw -B -ntp verify
# Từ root:
cd frontend && npm run check
```

PowerShell dùng `./mvnw.cmd` thay `sh mvnw`. `npm run check` chạy unit tests, typecheck và production build. `npm run preview` chỉ xem build tĩnh, không proxy API; full-stack local dùng dev server hoặc tự cấu hình reverse proxy khi deploy.

## Test trình duyệt

Build backend JAR bằng verify, khởi động database local và nạp các biến DB. Đảm bảo **8080 và 5173 đang trống**, vì Playwright tự khởi động/dừng backend JAR và Vite cho mỗi lần chạy:

```powershell
npx.cmd --prefix frontend playwright install chromium
./tools/dev.ps1 -Task e2e
```

Linux/macOS dùng `cd frontend && npx playwright install chromium && npm run test:e2e` sau khi export biến DB. CI cài thêm browser system dependencies.

E2E kiểm tra kết nối thật qua proxy, private API trả 401, điều hướng bàn phím và không tràn ngang ở điện thoại. Screenshot/trace ở `frontend/test-results/` được ignore; không chứa dữ liệu người thật ở bootstrap.

## Dừng và xử lý lỗi

- Backend/frontend chạy foreground: Ctrl+C trong terminal tương ứng.
- Database: `./tools/dev.ps1 -Task stop` hoặc `docker compose stop database`; giữ volume.
- Java không hỗ trợ release 21: chọn lại JAVA_HOME và PATH.
- npm báo engine không phù hợp: chọn Node 26 theo version files.
- Testcontainers không tìm Docker: khởi động Docker Desktop Linux containers, kiểm tra docker info; không đổi sang H2 để bỏ qua lỗi.
- Trang báo chưa kết nối: kiểm tra backend, DB environment và database. Health trả 503 khi database không khỏe; API nhân viên trả 401 khi chưa đăng nhập/hết phiên là hành vi đúng.
- Đổi cổng backend/frontend: đồng bộ application port, Vite proxy, Playwright config và hướng dẫn.

CI được cấu hình trong `.github/workflows/application.yml`, gồm make check và E2E trên database tạm riêng của job. Chưa có CI deploy production.

## Kết quả xác minh lần bootstrap

- 25 unit tests công cụ repo, checker cấu trúc và whitespace Git đạt.
- 3 backend integration tests với PostgreSQL thật đạt; Maven verify đóng gói JAR thành công.
- 4 frontend tests, TypeScript và production build đạt.
- 2 Playwright E2E đạt: kết nối thực qua proxy/private boundary và layout điện thoại/bàn phím.
- Health trực tiếp và qua Vite proxy trả UP; frontend trả HTTP 200. CI mới được cấu hình, chưa chạy trên GitHub trong phiên này.

Các server do phiên bootstrap khởi động nền có log và PID trong `.scratch/backend.log`, `.scratch/frontend.log`, `.scratch/dev-processes.json`. Nếu cần chạy E2E hoặc khởi động lại cùng cổng, xác định và dừng các process này trước; helper `-Task stop` chỉ dừng database. Các file `.scratch` là dữ liệu local, không được commit.

## Sử dụng các chức năng fitness

Trang CLB ở `/`, trang kỹ thuật bootstrap ở `/development`, nhân viên ở `/staff/login`. Các màn hình nhân viên:

- `/staff/members`: tạo/tìm/sửa/lưu trữ hồ sơ; cảnh báo số liên hệ đã có, không tự gộp.
- `/staff/members/:id`: xem lịch sử, đăng ký/gia hạn tạo kỳ mới và hủy có lý do. Không cho các kỳ chưa hủy chồng thời hạn.
- `/staff/plans`: tạo/sửa/ngừng sử dụng gói theo số ngày. Kỳ đã đăng ký giữ snapshot tên/thời lượng cũ.
- `/staff/consultations`: xem nội dung gốc, đổi NEW/CONTACTED/CLOSED và kiểm soát version.

### Tài khoản nhân viên

Trong workspace này, đọc STAFF_BOOTSTRAP_USERNAME và STAFF_BOOTSTRAP_PASSWORD tại `.env` bị Git ignore để đăng nhập; không đưa mật khẩu lên chat hoặc commit. Ứng dụng không có default account trong source.

Khi clone mới, operator cấp tài khoản bằng env:

| Biến | Giá trị cần đặt |
|---|---|
| STAFF_BOOTSTRAP_ENABLED | true khi cần cấp; mặc định false |
| STAFF_BOOTSTRAP_USERNAME | 3–64 ký tự chữ/số/dấu chấm/gạch, username mới |
| STAFF_BOOTSTRAP_NAME | Tên hiển thị, tối đa 100 ký tự |
| STAFF_BOOTSTRAP_PASSWORD | Mật khẩu ngẫu nhiên 12–64 ký tự ASCII, không có giá trị mặc định |
| SESSION_COOKIE_SECURE | true khi dùng HTTPS, false cho HTTP local |

Helper PowerShell nạp các biến provisioning/session này từ `.env` cùng các biến DB. Backend không tự đọc `.env` nếu chạy trực tiếp ngoài helper. Sau khi cấp, có thể tắt lại flag. Username đã tồn tại **không bị đổi/reset mật khẩu khi restart**.

Để khôi phục truy cập, operator có quyền máy chủ/DB có thể cấp một username mới bằng provisioning, kiểm tra truy cập rồi khóa username cũ bằng enabled=false trong `dino_fitness.staff_accounts`; lịch sử audit vẫn giữ. Tài khoản bị khóa mất quyền từ request tiếp theo, dù session còn sống. Chưa có UI quản trị nhiều cấp quyền hoặc public signup.

Session idle 30 phút. Login nhận form URL-encoded; frontend lấy CSRF token trước mỗi request ghi. Logout hủy session. Rate limit đơn instance: 20 login/phút/IP, 10 tư vấn/phút/IP, không tin header IP do client tự gửi. Nếu triển khai nhiều instance/proxy cần thiết kế giới hạn phân tán/trust proxy riêng.

### E2E và dữ liệu thử

Chạy E2E với env provisioning hợp lệ để cấp tài khoản cho server do Playwright khởi động. CI đã cấu hình tài khoản riêng của job. Bộ E2E tạo hồ sơ/gói/tư vấn có tiền tố E2E và số giả, không gửi thông báo hoặc liên hệ thực tế; không dùng database production. Dữ liệu thử được giữ trong database local để rà lịch sử.

Hai ảnh trang CLB là poster Black Friday người dùng cung cấp, bản 206 × 206 được lưu local không chỉnh sửa; chú thích rõ đây là tư liệu/ưu đãi cũ, không phải báo giá hiện hành. Xem [nguồn ảnh](sources/2026-12-12-club-images.md).

Các số đếm ở mục bootstrap phía trên là kết quả giai đoạn trước. Lượt triển khai fitness có 12 backend tests, 6 frontend tests và 5 E2E ngoài 25 tests công cụ repo; build và typecheck được chạy lại. Workflow GitHub mới được cấu hình, chưa được chạy từ phiên này. Dữ liệu nghiệp vụ dùng [ADR 0013](adr/0013-fitness-operations.md).

## Sources

- [Spec bootstrap](../specs/0005-project-bootstrap.md), [plan](../specs/0005-project-bootstrap.plan.md), [ADR 0012](adr/0012-build-foundation.md).
- [Compose](../compose.yaml), [PowerShell helper](../tools/dev.ps1), [Makefile](../Makefile), [health OpenAPI](../contracts/bootstrap-health.openapi.yaml).
