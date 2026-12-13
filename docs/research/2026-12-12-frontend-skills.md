---
type: Research note
title: "Skill frontend cho Dino Fitness"
description: "Đối chiếu nguồn upstream và kết quả chạy cục bộ để chọn skill thiết kế cho fitness và React."
generated: { by: codex, at: 2026-12-12 }
status: draft
---
# Skill frontend cho Dino Fitness

## Nguồn và lựa chọn

Đã xem trực tiếp SKILL.md của [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max/SKILL.md), [frontend-design của Anthropic](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md), và mô tả [web-design-guidelines của Vercel](https://github.com/vercel-labs/agent-skills#web-design-guidelines).

UI UX Pro Max được chọn vì có hàng dữ liệu Fitness/Gym và dữ liệu theo stack React trong cùng bộ tra cứu. Anthropic frontend-design hữu ích cho quyết định thẩm mỹ theo brief, còn Vercel hướng tới rà UI đã tồn tại. Chỉ cài một skill ở giai đoạn này để tránh chồng hướng dẫn.

## Kết quả đã chạy tại dự án

Phiên bản cài: `d638695a5f42a9ccf347025b6703872183d86f1d`. Các lệnh dùng đường dẫn từ root:

```sh
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "gym fitness" --domain product --max-results 1
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "gym fitness landing" --design-system -p "Dino Fitness"
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "form submission feedback" --stack react
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "error summary validation" --domain ux
```

| Truy vấn | Kết quả đúng phạm vi | Cách dùng |
|---|---|---|
| Product: gym fitness | Fitness/Gym App | Nhận diện ngành phù hợp, nhưng loại bỏ chức năng app hội viên ngoài spec |
| Design system | Feature-Rich Showcase; Vibrant & Block-based; Barlow Condensed / Barlow; bảng màu cam trên nền tối | Chuyển thành bản đề xuất trong design brief, chưa coi là nhận diện chính thức |
| Stack React | Trạng thái gửi form, submit handler và hướng dẫn React Forms | Giữ phần phù hợp với React gọi API Spring Boot; hướng dẫn về Actions/Server Functions hoặc phiên bản cụ thể chỉ xem lại khi chọn stack thực tế |
| UX error summary validation | Tổng hợp lỗi có focus và liên kết tới trường, giữ nội dung khi gửi lỗi | Áp dụng vào hướng dẫn form tư vấn |

Các kết quả trên lấy từ [products.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max/data/products.csv), [colors.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max/data/colors.csv), [typography.csv](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max/data/typography.csv), [React](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max/data/stacks/react.csv) và [UX guidelines](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/.claude/skills/ui-ux-pro-max/data/ux-guidelines.csv).

## Giới hạn

Kết quả là đề xuất thiết kế của skill, không phải dữ liệu fanpage Dino Fitness. Màu, font và nội dung kinh doanh chưa được chủ dự án duyệt. Không lưu raw output tự động thành design system chuẩn vì kết quả còn chứa đề xuất app hội viên không hợp phạm vi. Tài liệu dự án chỉ giữ phần đã rà mức phù hợp với spec.

## Sources

- Các nguồn upstream liên kết trực tiếp ở trên; UI UX Pro Max được ghim commit, hai phương án so sánh được đọc ngày 12/12/2026.
- [Giấy phép MIT upstream](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/d638695a5f42a9ccf347025b6703872183d86f1d/LICENSE).
