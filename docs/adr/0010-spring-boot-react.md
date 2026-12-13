---
type: Architecture Decision Record
title: "Dùng Spring Boot và ReactJS cho Dino Fitness"
description: "Ghi stack đã được yêu cầu và ranh giới backend, frontend trong cùng repository."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Dùng Spring Boot và ReactJS cho Dino Fitness

Người dùng yêu cầu Spring Boot cho backend và ReactJS cho frontend. Repository đặt hai phần trong `backend/` và `frontend/`, với tài liệu giao tiếp chung ở `contracts/`. Cách này giữ giao diện và xử lý nghiệp vụ độc lập, đồng thời cho phép cập nhật spec và hợp đồng API trong cùng một thay đổi.

## Consequences

Frontend trình bày và thu nhận dữ liệu; backend xác thực và tiếp nhận dữ liệu nghiệp vụ. Hai phần cần hợp đồng API và chiến lược triển khai được thống nhất trước khi code. Một ứng dụng Spring Boot phục vụ toàn bộ HTML sẽ ít ranh giới hơn nhưng không đáp ứng cấu trúc React frontend riêng được chọn cho dự án.

Chưa quyết định phiên bản, database, build tool, JavaScript/TypeScript, xác thực, hosting hoặc thư viện UI. Chưa thêm dependencies, manifest hay mã ứng dụng. Mọi đề xuất ngoài stack đã xác nhận vẫn nằm trong plan bản nháp.
