---
type: Architecture Decision Record
title: "Dùng UI UX Pro Max làm công cụ thiết kế frontend"
description: "Vendoring skill có dữ liệu Fitness/Gym và React, độc lập với dependencies ứng dụng."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Dùng UI UX Pro Max làm công cụ thiết kế frontend

Người dùng yêu cầu tìm và dùng skill frontend phù hợp fitness. Chọn UI UX Pro Max, ghim commit `d638695a5f42a9ccf347025b6703872183d86f1d`, cài trong `.agents/skills/ui-ux-pro-max/`. Skill có dữ liệu Fitness/Gym, công cụ tìm kiếm cục bộ và hướng dẫn React; sử dụng để chuẩn bị thiết kế Dino Fitness, không thay thế spec.

## Considered options

- UI UX Pro Max: có dữ liệu theo ngành và công cụ tra cứu chạy bằng Python standard library; chọn để có thể tái chạy các truy vấn cho fitness và React.
- Anthropic frontend-design: tập trung quyết định thị giác theo brief, không có cơ sở dữ liệu Fitness/Gym trong SKILL.md đã xem; chưa cần cài thêm một skill thiết kế trùng vai trò.
- Vercel web-design-guidelines: phù hợp rà UI đã có; dự án chưa có mã frontend nên chưa chọn cho lần này.

## Consequences

Giữ nguyên nội dung upstream và giấy phép MIT, thêm file UPSTREAM.md ghi nguồn. Skill được quản lý riêng khỏi nhóm skills trong APM manifest/lockfile, không thêm npm hoặc Maven dependency. Chi phí là thêm bộ dữ liệu và scripts của skill vào repo; đổi lại clone có thể tra cứu offline.

Kết quả Fitness/Gym thiên về ứng dụng hội viên; chỉ lấy hướng thị giác và UX phù hợp website giới thiệu, không tự thêm gamification, theo dõi sức khỏe hoặc chương trình tập. Kết quả React có thể giả định phiên bản hoặc Server Functions; không mặc định đổi backend Spring Boot hoặc chọn Next.js. Mọi màu/font sinh ra là đề xuất chờ xác nhận.

## Sources

- [UI UX Pro Max tại commit đã cài](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max).
- [So sánh và kết quả tra cứu](../research/2026-12-12-frontend-skills.md).
