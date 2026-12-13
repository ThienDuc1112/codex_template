---
type: Glossary
title: "Glossary"
description: "The project's own terms, opinionated, with the words to avoid."
generated: { by: claude-code/claude-opus-5-5, at: 2026-11-17T12:00:00Z }
status: draft
---
# Dino Fitness

Thuật ngữ dự án fitness; phần nghiệp vụ dưới đây dùng cho phạm vi website đang đề xuất.

This file is the glossary and nothing else: the project's own terms, one or two sentences each, opinionated, with the words to avoid. No general programming concepts, project facts, instructions or decisions; those live in `AGENTS.md`, `docs/`, `specs/` and `docs/adr/`. The name `GLOSSARY.md` is the one public domain-modeling skills look for (ADR 0004).

## Language

**Spec**:
The file in `specs/` that states what a feature must do: user scenarios, numbered requirements, success criteria. The source the code is built from.
_Avoid_: requirements doc, story, ticket

**Plan**:
The `.plan.md` file next to a spec that states how the feature is built.
_Avoid_: design, technical spec

**Bundle**:
The `docs/` folder as an Open Knowledge Format bundle: every page with frontmatter, an index, a log.
_Avoid_: wiki, knowledge base

## Fitness

**Khách truy cập (Visitor)**:
Người xem website công khai; không mặc định là hội viên hoặc có tài khoản.
_Avoid_: user khi cần phân biệt người xem với hội viên

**Yêu cầu tư vấn (Consultation request)**:
Thông tin khách chủ động gửi để Dino Fitness liên hệ tư vấn; chưa phải đăng ký gói tập, đặt lịch hoặc thanh toán.
_Avoid_: booking, đơn hàng, đăng ký hội viên

**Dịch vụ (Service)**:
Hoạt động tập luyện được Dino Fitness xác nhận cung cấp; chưa có danh sách dịch vụ chính thức trong repository.
_Avoid_: gói tập khi chỉ mô tả loại hoạt động

**Gói tập (Membership plan)**:
Đề nghị sử dụng dịch vụ với quyền lợi, thời hạn và mức phí được xác nhận; không đồng nghĩa với tài khoản hội viên.
_Avoid_: subscription nếu chưa có cơ chế gia hạn định kỳ

**Cơ sở (Location)**:
Địa điểm hoạt động thực tế có thông tin do chủ dự án xác nhận; chưa xác định số lượng hoặc địa chỉ trong repository.
_Avoid_: chi nhánh khi chưa xác nhận cơ cấu kinh doanh

**Huấn luyện viên (Trainer)**:
Người hướng dẫn tập luyện có hồ sơ được xác nhận; không mặc định mọi huấn luyện viên cung cấp dịch vụ PT.
_Avoid_: PT khi chưa xác nhận vai trò huấn luyện cá nhân

**Nhân viên (Staff)**:
Người được Dino Fitness cấp quyền sử dụng khu vực vận hành riêng tư, gồm tư vấn và quản lý hội viên trong phạm vi bản đầu.
_Avoid_: admin nếu chưa có vai trò quản trị riêng

**Hội viên (Member)**:
Người có hồ sơ do nhân viên quản lý; hồ sơ hội viên không đồng nghĩa với tài khoản đăng nhập hoặc có gói đang hiệu lực.
_Avoid_: user, account khi nói về hồ sơ hội viên

**Đăng ký gói (Membership)**:
Một kỳ sử dụng gói tập của hội viên, có ngày bắt đầu/kết thúc và lịch sử riêng; gia hạn tạo kỳ tiếp theo theo quy tắc được chốt.
_Avoid_: gói tập khi muốn nói về kỳ cụ thể của một hội viên

**Lưu trữ hồ sơ (Archive)**:
Ngừng sử dụng một hồ sơ trong thao tác thường ngày, vẫn giữ lịch sử; không phải xóa dữ liệu hoặc hủy mọi kỳ đăng ký.
_Avoid_: delete, xóa hội viên
