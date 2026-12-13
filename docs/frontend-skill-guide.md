---
type: Guide
title: "Dùng skill frontend cho Dino Fitness"
description: "Cách dùng UI UX Pro Max và giới hạn áp dụng cho website React Dino Fitness."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Dùng skill frontend cho Dino Fitness

Skill được cài tại [.agents/skills/ui-ux-pro-max](../.agents/skills/ui-ux-pro-max/SKILL.md), kèm scripts, dữ liệu, references, tests, giấy phép và thông tin nguồn. Được sử dụng từ lượt tiếp theo khi Codex nạp lại danh mục skill; trong phiên hiện tại vẫn có thể đọc SKILL.md trực tiếp và chạy công cụ theo đường dẫn.

## Khi dùng

Dùng khi lập phương án trang, chọn hệ thống thị giác, tạo component React hoặc rà responsive, form và accessibility. Đọc [spec](../specs/0003-fitness-website.md), [định hướng website](website-direction.md) và [hướng dẫn frontend](../frontend/AGENTS.md) trước. Không dùng skill này cho logic Spring Boot thuần backend.

## Quy trình cho dự án

1. Đọc SKILL.md của skill. Xác định mục tiêu là website giới thiệu phòng tập, không phải app theo dõi luyện tập.
2. Chạy truy vấn thiết kế mới bằng `--design-system`; dùng `--stack react` cho hướng dẫn triển khai. React là stack đã được người dùng chọn, chưa có phiên bản được chốt.
3. Kiểm tra domain và đối tượng kết quả. Nếu sai phạm vi hoặc rỗng, thử một lần với truy vấn hẹp hơn; không áp dụng kết quả chưa phù hợp.
4. Rà kết quả theo spec: bỏ booking, dashboard, gamification và chức năng chưa được duyệt; không thay Spring Boot bằng Server Functions/Next.js.
5. Lưu phần đã rà trong `docs/website-direction.md` với nhãn đề xuất, kèm index/log khi cập nhật. Bootstrap đã có React/CSS; không tự sinh thêm MASTER, tokens hoặc preview nếu không cần. Yêu cầu người dùng và nhận diện đã duyệt ưu tiên hơn gợi ý của skill.
6. Khi có yêu cầu code sau này, dùng checklist web trong `references/quick-reference.md`; chỉ dùng hướng dẫn native/mobile khi thật sự làm app native.

## Lệnh từ root

```sh
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "gym fitness landing" --design-system -p "Dino Fitness"
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "form submission feedback" --stack react
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "error summary validation" --domain ux
python -B .agents/skills/ui-ux-pro-max/scripts/validate_data.py
```

Các lệnh này chỉ đọc dữ liệu skill và in kết quả, không tạo ứng dụng. Không cần npm, framework mới hay Python package ngoài standard library.

## Cập nhật skill

Xem [UPSTREAM.md](../.agents/skills/ui-ux-pro-max/UPSTREAM.md) để biết commit, giấy phép và cách cập nhật. Skill này được cài bằng Codex skill installer, độc lập với `apm.yml` và `apm.lock.yaml`; không sửa lockfile APM để giả lập việc cài. Màu, font và nội dung đã được người dùng duyệt có ưu tiên cao hơn gợi ý sinh lại.

## Sources

- [ADR 0011](adr/0011-fitness-frontend-skill.md).
- [Kết quả nghiên cứu và truy vấn](research/2026-12-12-frontend-skills.md).
