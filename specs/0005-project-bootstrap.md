---
type: Specification
title: "Spec 0005: khởi tạo dự án chạy được"
description: "Phạm vi bootstrap B01 được yêu cầu triển khai trước các nghiệp vụ fitness."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Spec 0005: khởi tạo dự án chạy được

## Intent

Tạo nền tảng Spring Boot, React và PostgreSQL có thể chạy/test trên máy phát triển và CI. Người dùng đã yêu cầu bắt đầu tạo dự án sau khi review bộ kế hoạch. Lần triển khai này hoàn thành bootstrap B01; chưa kích hoạt nghiệp vụ tư vấn hoặc hội viên còn có quy tắc chi tiết cần chốt.

## User scenarios

### Kiểm tra nền tảng backend (P1)

- Given PostgreSQL khả dụng, when chạy backend, then migration ban đầu được áp dụng và health API trả trạng thái UP mà không lộ cấu hình hay credential.
- Given khách chưa đăng nhập, when gọi API nhân viên hoặc endpoint quản trị chưa được công bố, then không nhận dữ liệu riêng tư hoặc quyền truy cập.

### Mở bản phát triển frontend (P1)

- Given frontend và backend khả dụng, when mở trang khởi đầu, then thấy Dino Fitness, nhãn bản phát triển và kết quả kiểm tra backend thật.
- Given backend không khả dụng hoặc phản hồi không hợp lệ, when trang kiểm tra kết nối, then thể hiện chưa kết nối được và cho phép thử lại; không giả báo hệ thống hoạt động.
- Given dùng điện thoại hoặc bàn phím, when xem và thao tác trên trang, then nội dung không tràn ngang và hành động chính có thể truy cập.

### Xây dựng lại từ repository (P1)

- Given môi trường có các runtime đã ghi và Docker, when chạy lệnh kiểm tra được tài liệu hóa, then build/test backend dùng PostgreSQL tạm và build/test frontend đều chạy được.

## Requirements

- FR-001: Backend MUST chạy với Java 21, Maven Wrapper và PostgreSQL, có migration được quản lý phiên bản; không dùng database trong bộ nhớ thay thế integration test.
- FR-002: Health API MUST chỉ trả trạng thái tổng quát; các API chưa được công bố MUST bị chặn và không có tài khoản mặc định để truy cập.
- FR-003: Frontend MUST dùng React/TypeScript, có trạng thái đang kiểm tra, kết nối được, lỗi và thử lại dựa trên phản hồi backend thật.
- FR-004: Trang khởi đầu MUST ghi rõ bản phát triển, dùng tiếng Việt và không trình bày giá/dịch vụ/liên hệ tự đặt như dữ kiện thật.
- FR-005: Trang MUST hỗ trợ điện thoại, bàn phím và giảm chuyển động theo tùy chọn người dùng.
- FR-006: Repository MUST có lệnh build/test, cấu hình PostgreSQL local và CI thực thi kiểm tra ứng dụng, với versions/lockfiles có thể tái lập.
- FR-007: Credential MUST nằm ngoài tracked source; cấu hình mẫu MUST chỉ có placeholder và database local MUST chỉ bind loopback.

## Success criteria

- SC-001: Backend integration tests qua HTTP chạy với PostgreSQL thật do Testcontainers tạo và có migration thành công.
- SC-002: Frontend typecheck, unit tests và production build đạt; smoke E2E kiểm tra kết nối thật và viewport điện thoại.
- SC-003: Có hướng dẫn chạy cho Windows/Linux, không yêu cầu cấu hình riêng của máy người viết trong tracked files.

## Out of scope

CRUD hội viên, đăng ký/gia hạn gói, đăng nhập nhân viên, tiếp nhận tư vấn, nội dung kinh doanh thật và deploy production. Các phần đó tiếp tục theo specs 0003–0004 và B02–B09.

## Decisions

- [ADR 0012](../docs/adr/0012-build-foundation.md); chi tiết triển khai trong [plan 0005](0005-project-bootstrap.plan.md).
