---
type: Change report
title: "Các thay đổi chuẩn bị dự án Dino Fitness"
description: "Danh sách file đã sửa/thêm cho dự án Spring Boot và ReactJS, chỉ ở giai đoạn cấu trúc và tài liệu."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Các thay đổi chuẩn bị dự án Dino Fitness

Tài liệu này lưu các lần chuẩn bị trước khi code. Hiện đã bắt đầu bootstrap B01 theo [spec 0005](../specs/0005-project-bootstrap.md); hướng dẫn và trạng thái hiện tại ở [local development](local-development.md). Các mô tả “chưa có mã” bên dưới phản ánh thời điểm chuẩn bị tương ứng.

Phần nghiệp vụ fitness đã được triển khai tiếp: controllers/services content, consultation, identity, member, membership và shared; migration V2; PublicHome/StaffApp và các trang con; unit/integration/E2E tests. Hai ảnh JPG ở `frontend/public/club/` có [nguồn](sources/2026-12-12-club-images.md). Thay đổi nền tảng theo [ADR 0013](adr/0013-fitness-operations.md), hợp đồng `contracts/fitness-api.md` và cách cấp tài khoản ở hướng dẫn local. Không commit hoặc publish production trong phiên làm việc này.

## Phạm vi

Chuyển template Codex thành cấu trúc dự án website **Dino Fitness** dùng **Spring Boot backend + ReactJS frontend**. Người dùng đã xác nhận thương hiệu. Chỉ thay đổi cấu trúc, hướng dẫn và tài liệu; chưa viết mã ứng dụng.

## File đã sửa

| File | Thay đổi và mục đích |
|---|---|
| [README.md](../README.md) | Giới thiệu dự án fitness, cách bắt đầu, cấu trúc, trạng thái chưa có ứng dụng và liên kết báo cáo này |
| [AGENTS.md](../AGENTS.md) | Ngữ cảnh Dino Fitness, stack, giai đoạn tài liệu, quy tắc dùng nội dung đã xác nhận và các tài liệu cần đọc |
| [.gitignore](../.gitignore) | Bỏ qua output Java/Spring Boot, dependencies/build React và file IDE cục bộ |
| [apm.yml](../apm.yml) | Đổi tên/mô tả dự án; không thay phiên bản hoặc nguồn skills |
| [GLOSSARY.md](../GLOSSARY.md) | Thêm thuật ngữ khách truy cập, yêu cầu tư vấn, dịch vụ, gói tập, cơ sở và huấn luyện viên |
| [architecture.md](architecture.md) | Mô tả ranh giới frontend/backend/contracts, luồng dự kiến và các quyết định chưa chốt |
| [index.md](index.md) | Liệt kê tài liệu fitness mới |
| [adr/index.md](adr/index.md) | Liệt kê ADR 0010 |
| [log.md](log.md) | Ghi lần chuẩn bị này, lý do và liên kết truy vết |

## File/thư mục mới

| File | Vai trò |
|---|---|
| [backend/README.md](../backend/README.md) | Ranh giới Spring Boot và cây thư mục mã nguồn dự kiến |
| [backend/AGENTS.md](../backend/AGENTS.md) | Quy tắc Codex khi triển khai backend sau này |
| [frontend/README.md](../frontend/README.md) | Ranh giới ReactJS và cây thư mục dự kiến |
| [frontend/AGENTS.md](../frontend/AGENTS.md) | Quy tắc nội dung, UI, trạng thái form và giao tiếp API |
| [contracts/README.md](../contracts/README.md) | Vị trí dành cho hợp đồng API; chưa định nghĩa endpoint |
| [product-brief.md](product-brief.md) | MVP đề xuất, ngoài phạm vi và thông tin cần xác nhận |
| [website-direction.md](website-direction.md) | Luồng trang chủ, hướng thị giác và trải nghiệm đề xuất |
| [sources/2026-12-12-fitness-project-request.md](sources/2026-12-12-fitness-project-request.md) | Lưu nguyên văn yêu cầu ban đầu |
| [research/2026-12-12-dino-fitness-reference.md](research/2026-12-12-dino-fitness-reference.md) | Ghi kết quả tham khảo và giới hạn truy cập Facebook |
| [adr/0010-spring-boot-react.md](adr/0010-spring-boot-react.md) | Ghi stack đã yêu cầu và ranh giới repository |
| [specs/0003-fitness-website.md](../specs/0003-fitness-website.md) | Spec bản nháp: giới thiệu, nội dung đã xác nhận và đề xuất yêu cầu tư vấn |
| [specs/0003-fitness-website.plan.md](../specs/0003-fitness-website.plan.md) | Plan bản nháp: cấu trúc, thứ tự triển khai và kiểm tra tương lai |
| [fitness-setup-changes.md](fitness-setup-changes.md) | Báo cáo này |

## Điều chưa làm

Chưa tạo Java, JSX/TSX, CSS, build manifest, database schema, API, ảnh/logo, test ứng dụng, Docker hay triển khai. Các cây `src/` trong README là đề xuất, chưa được sinh. Không cài dependencies. Công cụ repo, Makefile, CI và lockfile skills không thay đổi trong lần chuẩn bị này.

## Trạng thái xác nhận

Đã xác nhận: thương hiệu Dino Fitness, Spring Boot backend, ReactJS frontend và yêu cầu chưa code. Chưa xác nhận: phạm vi MVP, form tư vấn, nhận diện, dữ liệu kinh doanh, phiên bản, database và công cụ build. Tài liệu phân biệt rõ đề xuất với dữ kiện thực tế; fanpage hiện chưa đọc được.

## Kiểm tra áp dụng

Chạy unit tests công cụ repo và checker cấu trúc theo Makefile, cùng kiểm tra whitespace Git. Đây không phải kiểm tra backend/frontend vì ứng dụng chưa tồn tại. Việc sửa Markdown và cấu trúc không thay đổi hành vi công cụ nên không thêm test ứng dụng.

Kết quả sau thay đổi: `python -B -m unittest discover -s tools/tests` đạt 25 tests; `python -B tools/check_repo.py` báo repository consistent; `git diff --check` không có lỗi whitespace. Dùng các lệnh Python tương đương vì môi trường hiện không có make.

## Bổ sung skill frontend theo yêu cầu tiếp theo

- Thêm `.agents/skills/ui-ux-pro-max/` từ commit ghim, giữ scripts/data/references/tests, thêm `LICENSE.txt` và `UPSTREAM.md`.
- Thêm [hướng dẫn skill](frontend-skill-guide.md), [nghiên cứu lựa chọn](research/2026-12-12-frontend-skills.md) và [ADR 0011](adr/0011-fitness-frontend-skill.md).
- Cập nhật `AGENTS.md`, `frontend/AGENTS.md`, `frontend/README.md`, README root, plan 0003 và design brief để dùng skill vào fitness/React. Thêm chú thích quản lý skill riêng trong `apm.yml`, cập nhật indexes và log.
- Đã áp dụng kết quả đã rà vào bản đề xuất thiết kế; chưa sinh component, CSS, HTML hoặc cài dependencies ứng dụng.

## Bổ sung tài liệu chuẩn bị build

- Thêm [build readiness](build-readiness.md), [spec 0004](../specs/0004-member-management.md), [plan 0004](../specs/0004-member-management.plan.md), [API nháp](../contracts/fitness-api.md), [ADR 0012 draft](adr/0012-build-foundation.md), [nguồn kỹ thuật](research/2026-12-12-build-foundation.md) và [xác nhận phạm vi](sources/2026-12-12-build-scope.md).
- Mở rộng plan 0003 thành B00–B09 có phụ thuộc/FR/tiêu chí hoàn thành; cập nhật spec 0003, product brief, kiến trúc, hướng dẫn root/backend/frontend/contracts, glossary, định hướng website, giải thích hệ thống, indexes và log.
- Phạm vi đã chọn là nhân viên quản lý hội viên/thời hạn; các chi tiết nghiệp vụ và nền tảng vẫn draft, không đánh dấu đã duyệt. Không tạo manifests hoặc mã sản phẩm.

## Sources

- [Yêu cầu gốc](sources/2026-12-12-fitness-project-request.md) và xác nhận thương hiệu trong phiên làm việc.
- [Ghi chú nghiên cứu](research/2026-12-12-dino-fitness-reference.md).
