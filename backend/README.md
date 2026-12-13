# Dino Fitness backend

Spring Boot **4.2.0**, Java **21**, Maven Wrapper **3.10.3**; PostgreSQL 17 với Flyway. Package gốc `vn.dinofitness`. Đã có nội dung công khai, tư vấn, session auth, hồ sơ/gói/kỳ hội viên, audit và migration V2. Tài khoản chỉ được cấp khi operator bật provisioning env.

## Chạy và kiểm tra

Từ root trên Windows: `./tools/dev.ps1 -Task backend` hoặc `-Task check`. Helper nạp các biến DB đã biết từ root `.env`, không thực thi file đó như shell code.

Từ thư mục backend, sau khi export biến môi trường:

```sh
sh mvnw spring-boot:run
sh mvnw -B -ntp verify
```

PowerShell dùng `./mvnw.cmd`. `verify` cần Docker; Testcontainers tạo PostgreSQL tạm độc lập, không dùng database dev và không skip khi Docker thiếu.

## Runtime

- `GET /api/v1/system/health`: trả trạng thái tổng quát, không lộ cấu hình; DOWN trả 503.
- Public API gồm health, content, CSRF và tiếp nhận tư vấn. Form login dùng URL-encoded/session/CSRF; staff API chỉ dành cho nhân viên hoạt động. Không có tài khoản mặc định.
- `DB_URL` mặc định trỏ localhost:5433/dino_fitness; `DB_USERNAME` mặc định dino_fitness. `DB_PASSWORD` bắt buộc từ environment.
- Flyway tạo schema `dino_fitness`, chạy V1/V2 cho accounts, members, plans, memberships, consultations và audit. Hibernate chỉ validate, không tự sửa schema.

Hướng dẫn đầy đủ: [local development](../docs/local-development.md). Phần tiếp theo: [plan tổng](../specs/0003-fitness-website.plan.md), [plan hội viên](../specs/0004-member-management.plan.md), [API nháp](../contracts/fitness-api.md). Health được mô tả riêng tại [OpenAPI](../contracts/bootstrap-health.openapi.yaml).
