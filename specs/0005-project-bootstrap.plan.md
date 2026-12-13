---
type: Plan
title: "Plan 0005: bootstrap backend/frontend"
description: "Ranh giới triển khai, public health API và kiểm tra PostgreSQL/React xuyên hệ thống."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Plan 0005: bootstrap backend/frontend

Khởi tạo B01 theo yêu cầu bắt đầu triển khai. Base package `vn.dinofitness`; backend Spring Boot/Java 21, frontend React/TypeScript/Vite; PostgreSQL 17, Flyway. Exact dependency versions nằm ở pom.xml/package.json/lockfile. Chọn Node LTS đã tải và kiểm tra SHA-256, ghi phiên bản vào `.nvmrc` và `.node-version`.

## Backend

- Dùng Spring Initializr chính thức để có Maven Wrapper và dependency management đúng version.
- Health qua Actuator tại `GET /api/v1/system/health`, chỉ expose health, show-details=never; kiểm tra cả database. Không tạo HTTP endpoint cho nghiệp vụ chưa triển khai.
- Spring Security chỉ permit public health; mọi request khác bị chặn. Không bật basic/form login hoặc cung cấp tài khoản mặc định; user store rỗng cho tới B04.
- Flyway quản lý schema `dino_fitness`; migration đầu chỉ tạo nền schema marker, chưa tạo bảng hội viên hoặc chốt quy tắc nghiệp vụ.
- Test qua HTTP thật với SpringBootTest RANDOM_PORT và Testcontainers PostgreSQL; không skip khi Docker thiếu. Health UP chứng minh context, connection và migration chạy thành công; private endpoint và management info bị chặn.

## Frontend

- Trang khởi đầu Dino Fitness có nhãn bản phát triển, hướng thị giác fitness và component trạng thái kết nối thật. Chưa có form tư vấn giả hoặc link chức năng hội viên chưa tồn tại.
- API client gọi health bằng đường dẫn cùng origin; Vite proxy `/api` tới backend local.
- Component tests mock fetch tại biên mạng để kiểm tra pending, UP, lỗi HTTP/schema và thử lại; E2E dùng backend và PostgreSQL thật để kiểm tra wiring.
- Giới hạn thời gian health request, hỗ trợ abort khi unmount; lỗi không hiển thị raw server details.

## Local và CI

- Compose chỉ chạy PostgreSQL, bind 127.0.0.1, volume riêng; password bắt buộc qua env, không có default credential trong compose.
- Backend đọc DB_URL/DB_USERNAME/DB_PASSWORD từ environment. Root `.env.example` được phép commit, `.env` thật vẫn bị ignore; backend không tự đọc root `.env`, cần export khi chạy.
- CI cài Java/Node và chạy wrapper verify, frontend tests/build và E2E. Lệnh make tương đương các lệnh trực tiếp trong README.
- Không commit, push hoặc triển khai trong lần này.
