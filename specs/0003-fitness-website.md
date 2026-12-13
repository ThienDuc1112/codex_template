---
type: Specification
title: "Spec 0003: website Dino Fitness"
description: "Website giới thiệu và nhận tư vấn đã được triển khai theo yêu cầu tiếp tục phát triển."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Spec 0003: website Dino Fitness

## Intent

Giúp khách truy cập tìm hiểu Dino Fitness qua nội dung đã được xác nhận, xem trên điện thoại và gửi yêu cầu tư vấn. Người dùng đã chọn bản đầu gồm giới thiệu, tư vấn và nhân viên quản lý hội viên; phần riêng tư thuộc spec 0004. Người dùng đã yêu cầu tiếp tục triển khai các chức năng theo plan; form được hiện thực theo hợp đồng API. Thông tin kinh doanh chưa xác nhận không được tự công bố.

## User scenarios

### Tìm hiểu phòng tập (P1)

- Given có nội dung công khai được xác nhận, when khách mở website, then khách thấy tên Dino Fitness, nội dung giới thiệu và cách yêu cầu tư vấn.
- Given chưa có dữ liệu dịch vụ hoặc giá, when xem bản phát hành, then website không hiển thị thông tin tự đặt hay placeholder như dữ kiện thật.
- Given màn hình nhỏ hoặc chỉ dùng bàn phím, when khách điều hướng, then nội dung và hành động chính vẫn truy cập được.

### Gửi yêu cầu tư vấn (P1)

- Given thông tin hợp lệ và đã đồng ý được liên hệ, when gửi form và hệ thống lưu thành công, then khách thấy xác nhận đã tiếp nhận.
- Given dữ liệu thiếu hoặc không hợp lệ, when gửi form, then lỗi chỉ rõ trường cần sửa và không tạo yêu cầu tư vấn.
- Given hệ thống không tiếp nhận được, when gửi form, then khách thấy thông báo lỗi, giữ được nội dung và có thể thử lại.
- Given thao tác gửi đã được lưu nhưng phản hồi bị gián đoạn, when khách thử lại cùng thao tác, then hệ thống không tạo thêm yêu cầu tư vấn trùng.

### Xem kênh liên hệ (P1)

- Given đã xác nhận kênh liên hệ, when khách chọn kênh đó, then website mở đúng kênh và không dùng thông tin liên hệ giả.

## Requirements

- FR-001: Website MUST sử dụng tên Dino Fitness và nội dung khách truy cập bằng tiếng Việt.
- FR-002: Website MUST cung cấp giới thiệu và hành động yêu cầu tư vấn rõ ràng.
- FR-003: Website MUST chỉ công bố dịch vụ, giá, cơ sở, đội ngũ và thông tin liên hệ đã được xác nhận.
- FR-004: Website MUST hỗ trợ thao tác trên điện thoại và điều hướng bàn phím, với nhãn form và thông báo lỗi dễ hiểu.
- FR-005: Hệ thống MUST kiểm tra dữ liệu bắt buộc và xác nhận đồng ý được liên hệ trước khi tiếp nhận.
- FR-006: Hệ thống MUST chỉ báo tiếp nhận thành công sau khi lưu yêu cầu tư vấn thành công.
- FR-007: Website MUST thể hiện đang gửi, lỗi và thành công; khi lỗi, nội dung form MUST được giữ để sửa hoặc thử lại.
- FR-008: Hệ thống MUST giới hạn việc thu thập và hiển thị thông tin liên hệ theo mục đích tư vấn đã được xác nhận.
- FR-009: Website MUST không xuất bản nội dung mẫu chưa xác nhận, đánh giá giả hoặc số liệu thành tích tự đặt.
- FR-010: Hệ thống MUST xử lý việc gửi lại cùng một thao tác tư vấn mà không tạo bản ghi trùng hoặc công khai nội dung liên hệ.

## Success criteria

- SC-001: Mỗi acceptance scenario có kiểm tra phù hợp trước khi công bố tính năng; tests bootstrap spec 0005 không thay thế tests nghiệp vụ này.
- SC-002: Toàn bộ dữ kiện kinh doanh hiển thị trong bản phát hành đã được chủ dự án xác nhận.
- SC-003: Luồng yêu cầu tư vấn phân biệt đúng thành công, dữ liệu sai và lỗi hệ thống.

## Out of scope

Bootstrap nền tảng thuộc [spec 0005](0005-project-bootstrap.md). Ngoài bản đầu: tài khoản hội viên, thanh toán, mua gói trực tuyến, đặt lịch lớp/PT, CMS và lưu hồ sơ sức khỏe. Quản lý hội viên bởi nhân viên thuộc [spec 0004](0004-member-management.md), không bị loại khỏi sản phẩm.

## Nội dung và vận hành

Form thu tên, số liên hệ, nhu cầu tùy chọn, consent theo contact-v1 và requestId. Hai ảnh poster do người dùng cung cấp được lưu local, ghi rõ tư liệu/ưu đãi cũ. Không tự công bố giá, hotline, địa chỉ hoặc dịch vụ hiện hành chưa xác nhận. Trước production cần chủ CLB chốt người xử lý tư vấn, retention và nội dung quyền riêng tư; phát hành production chưa thuộc lần này.

## Decisions

- [ADR 0010](../docs/adr/0010-spring-boot-react.md).
