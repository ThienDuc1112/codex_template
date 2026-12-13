---
type: Plan
title: "Plan 0003: cấu trúc dự án Dino Fitness"
description: "Kế hoạch build toàn sản phẩm theo lát cắt, phụ thuộc, kiểm thử và điều kiện phát hành."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Plan 0003: cấu trúc dự án Dino Fitness

## Kế hoạch build bản đầu

Phạm vi đã xác nhận: website giới thiệu + tư vấn + nhân viên quản lý hồ sơ/thời hạn gói tập; hội viên không cần tài khoản. Spec 0003 bao phủ phần công khai, [spec 0004](0004-member-management.md) bao phủ phần nhân viên. Người dùng yêu cầu triển khai phần còn lại theo plan; B02–B08 đã có implementation và kiểm tra local. B09 production chưa thực hiện.

Điểm vào: [build readiness](../docs/build-readiness.md). Các phương án cần duyệt: [ADR 0012](../docs/adr/0012-build-foundation.md), [API nháp](../contracts/fitness-api.md), [data model và test matrix](0004-member-management.plan.md).

**Tiến độ:** B01–B07 đã có implementation, B08 có kiểm tra local và còn rà nội dung chính thức trước phát hành. B09 production chưa thực hiện. CI đã cấu hình, chưa có kết quả chạy trên GitHub trong phiên này. ADR 0013 ghi persistence/security hiện hành; ảnh và consent cần được xem trong bối cảnh phát triển local.

### Công việc và phụ thuộc

Các dòng dưới là checklist kỹ thuật của plan, không phải tickets đã được tạo trên issue tracker. Khi tạo ticket, dùng mã Bxx làm tham chiếu và link spec/FR đầy đủ. B01 được triển khai theo [spec/plan 0005](0005-project-bootstrap.md); các bước nghiệp vụ còn lại chưa hoàn thành. B00 đã chốt nền tảng để bootstrap, các quy tắc gói và dữ liệu vận hành phải chốt trước bước tương ứng.

| Mã | Phần việc, có kết quả xem được | Phụ thuộc | Spec / FR | Tiêu chí hoàn thành khi triển khai |
|---|---|---|---|---|
| B00 | Chốt phạm vi, nghiệp vụ gói, công cụ và contracts | Không | 0003/001–009; 0004/001–013 | Quyết định được ghi; docs liên quan không còn câu hỏi chặn bước tiếp theo |
| B01 | Bootstrap backend/frontend, database local, health check và smoke UI | B00 | Hỗ trợ cả hai specs | Wrapper/lockfile, migration ban đầu, hướng dẫn Windows/Linux, build/test chạy từ root; CI thực thi ứng dụng |
| B02 | Trang giới thiệu đọc nội dung công khai từ backend | B01 | 0003/001–004, 009 | Luồng React → API chạy được với dữ liệu preview có nhãn; public response không có PII |
| B03 | Gửi tư vấn và xác nhận lưu | B02 | 0003/005–008, 010 | Database commit trước thành công; validation, consent, request replay, lỗi lưu và timeout được kiểm tra |
| B04 | Đăng nhập/đăng xuất nhân viên và private API boundary | B01 | 0004/001–002, 013 | Session/CSRF đúng, credential không trong source; không login thì không xem/sửa private data |
| B05 | Nhân viên xem và xử lý yêu cầu tư vấn | B03, B04 | 0004/010–013 | Danh sách/chi tiết/trạng thái có audit, phân trang, version conflict và E2E |
| B06 | Hồ sơ hội viên và danh mục gói tập | B04 | 0004/003–006, 009, 011–013 | Tạo/tìm/xem/sửa/lưu trữ hội viên; quản lý gói; validate, history và quyền đúng |
| B07 | Đăng ký/gia hạn/hủy gói tập | B06 | 0004/007–009, 011–013 | Ngày biên, replay, cạnh tranh ghi, snapshot và audit được kiểm tra trên PostgreSQL |
| B08 | Hoàn thiện UI, nội dung thật và kiểm thử toàn luồng | B02–B07 | Cả hai specs | Keyboard/mobile, private routes, lỗi API/mất phiên; mọi scenario có bằng chứng kiểm thử |
| B09 | Staging, migration, backup/restore và phát hành | B08 | Tiêu chí thành công cả hai specs | Không placeholder/bí mật; rollback và vận hành được thử; production chỉ sau chỉ định của người dùng |

```mermaid
flowchart LR
    B00 --> B01
    B01 --> B02 --> B03
    B01 --> B04
    B03 --> B05
    B04 --> B05
    B04 --> B06 --> B07
    B05 --> B08
    B07 --> B08
    B08 --> B09
```

### Cây mã nguồn dự kiến khi bootstrap

```text
backend/
  src/main/java/<base-package>/
    content/          # nội dung công khai đã xác nhận
    consultation/     # tiếp nhận và xử lý tư vấn
    identity/         # xác thực nhân viên
    member/           # hồ sơ hội viên
    membership/       # gói tập và các kỳ đăng ký
    audit/            # lịch sử thao tác
  src/main/resources/db/migration/
  src/test/java/<base-package>/
frontend/
  src/app/            # router và khởi tạo
  src/pages/          # public, login và staff
  src/features/       # consultation, member, membership
  src/components/     # thành phần dùng chung
  src/services/       # API client, session/CSRF
  src/styles/
contracts/            # OpenAPI khi hợp đồng được duyệt
```

Cây trên mô tả mục tiêu toàn sản phẩm. B01 hiện tạo entrypoint Spring Boot, security boundary, migration, React App/API health client và tests; chưa tạo module nghiệp vụ rỗng. Java 21/Maven, React TypeScript/Vite và PostgreSQL/Flyway đã được áp dụng theo ADR 0012.

### Môi trường và lệnh cần tạo ở B01

- Local: frontend dev server, backend, database tách dữ liệu dev/test; dùng proxy `/api` thay vì mở CORS tùy tiện.
- Staging: dữ liệu giả, tài khoản riêng; topology cùng origin giống production để thử cookie và CSRF.
- Production: HTTPS, backup, secrets ngoài repo; người phụ trách vận hành và chính sách dữ liệu được xác nhận.
- Khi có manifests: backend dùng Maven Wrapper verify; frontend có npm scripts typecheck/test/build, E2E sau khi stack khởi động. Ghi lệnh chính xác cho PowerShell và CI vào README/Makefile; không ghi các lệnh dự kiến là đã chạy.
- Biến môi trường sẽ tài liệu hóa: kết nối DB và credential chỉ backend; frontend chỉ có cấu hình công khai/API base. Không đưa password hoặc private key vào biến được bundle frontend. `.env.example` chỉ được tạo khi các biến thực sự được sử dụng và chứa placeholder, không có bí mật.

### Ma trận test website công khai

| Acceptance scenario | Spec 0003 FR | Kiểm tra khi triển khai |
|---|---|---|
| Tên/thông tin giới thiệu và CTA | 001–003 | Component + API public response; dữ liệu đã xác nhận |
| Không có giá/dịch vụ chưa xác nhận | 003, 009 | Test nội dung xuất bản và checklist chủ dự án |
| Màn hình nhỏ và bàn phím | 004 | E2E keyboard, viewport 375/768/1440 và rà thủ công focus |
| Gửi form hợp lệ | 005–006, 008 | API + database; UI chỉ thành công sau commit |
| Trường sai hoặc không có consent | 005, 008 | API từ chối; UI hiển thị lỗi theo trường |
| Lỗi lưu, mạng hoặc timeout | 006–007 | Integration rollback + component giữ form |
| Gửi lại thao tác đã lưu khi phản hồi gián đoạn | 010 | Integration request replay/payload conflict; không tạo thêm tư vấn hoặc trả nội dung riêng tư |
| Chọn kênh liên hệ | 002–003 | Link đúng dữ liệu đã xác nhận, không tự đặt hotline |

Test phần nhân viên xem [plan 0004](0004-member-management.plan.md). B08 phải review cả tiêu chuẩn repo và từng FR; tests công cụ template không thay thế kiểm thử sản phẩm.

## Hiện trạng

Đã có Spring Boot/React và schema V2 cho nghiệp vụ; hợp đồng API Markdown mô tả implementation hiện tại. Stack Spring Boot + ReactJS đã được yêu cầu; xem [ADR 0010](../docs/adr/0010-spring-boot-react.md).

## Ranh giới đề xuất

- `frontend/`: trình bày nội dung tiếng Việt và form yêu cầu tư vấn; giao tiếp backend qua hợp đồng đã thống nhất.
- `backend/`: một ứng dụng Spring Boot, chia nội dung công khai, tư vấn, xác thực, hội viên và đăng ký gói; kiểm tra dữ liệu và quản lý việc lưu. Chưa cần microservices.
- `contracts/`: hợp đồng API, quy tắc validation và lỗi; chọn định dạng cụ thể khi thiết kế API.
- Nội dung, assets và thông tin liên hệ theo [design brief](../docs/website-direction.md), chỉ dùng dữ liệu đã xác nhận.

## Các lựa chọn chưa chốt

ADR 0013 ghi nền tảng và các quy tắc đã triển khai, gồm session idle/rate limit. Hosting, SEO public, retention và quy trình vận hành production còn cần CLB xác nhận trước phát hành. Checklist ở build readiness là nguồn theo dõi các quyết định này.

## Thứ tự sau khi được yêu cầu triển khai

1. Chốt câu hỏi mở trong spec và nội dung thương hiệu.
2. Chốt công cụ, phiên bản và lưu trữ; bổ sung ADR khi cần. Khởi tạo ứng dụng và thêm lệnh chạy/test thực tế vào README, Makefile, CI.
3. Thống nhất hợp đồng nội dung và yêu cầu tư vấn, validation và lỗi.
4. Làm từng lát cắt B02–B07: công khai → tư vấn → đăng nhập nhân viên → xử lý tư vấn/hồ sơ/gói tập.
5. Kiểm tra theo FR, rà thông tin kinh doanh, khả năng tiếp cận và dữ liệu cá nhân trước khi triển khai.

## Kiểm tra dự kiến khi có ứng dụng

Khi chuẩn bị UI, dùng skill `ui-ux-pro-max` theo [hướng dẫn](../docs/frontend-skill-guide.md), đã ghim nguồn trong [ADR 0011](../docs/adr/0011-fitness-frontend-skill.md). Skill chỉ hỗ trợ thiết kế/UX và hướng dẫn React; không mở rộng spec hoặc quyết định dependencies ứng dụng. Các gợi ý đã rà nằm ở [định hướng website](../docs/website-direction.md).

- Backend: qua API công khai, kiểm tra dữ liệu hợp lệ, dữ liệu sai, không có đồng ý liên hệ và lỗi lưu; dùng dữ liệu tạm, không dùng liên hệ thật (FR-005, FR-006, FR-008).
- Frontend: nội dung tiếng Việt, trạng thái form và giữ nội dung khi lỗi (FR-001–FR-003, FR-007, FR-009).
- Luồng tích hợp: gửi yêu cầu tư vấn từ UI đến backend và xác nhận chỉ khi lưu thành công (FR-006).
- Kiểm tra trên viewport điện thoại và bàn phím; rà nội dung chưa xác nhận (FR-004, FR-009).

Có backend integration tests nghiệp vụ trên PostgreSQL, frontend tests và Playwright E2E cho public/staff. Bộ kiểm tra cuối và hướng dẫn vận hành được ghi trong docs/local-development.md; chưa có kiểm thử production/backup trên hosting.
