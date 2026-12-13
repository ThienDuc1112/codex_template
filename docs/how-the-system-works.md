---
type: Guide
title: "Hệ thống Dino Fitness hoạt động như thế nào"
description: "Giải thích cấu trúc repository, quy trình Codex, skill frontend, kiểm tra và kiến trúc ứng dụng dự kiến bằng diagram."
generated: { by: codex, at: 2026-12-12 }
status: stable
---
# Hệ thống Dino Fitness hoạt động như thế nào

Repository hiện là bộ hướng dẫn và công cụ để phát triển website **Dino Fitness** bằng Codex. **Spring Boot**, **ReactJS** và PostgreSQL đã có bootstrap chạy được: trang phát triển, health API, migration và tests. Đã có tư vấn, session login và quản lý hồ sơ/gói/kỳ hội viên theo specs 0003–0004. Xem [hướng dẫn chạy](local-development.md) và spec 0005.

Tài liệu này giải thích phần đang dùng được và kiến trúc dự kiến sau khi triển khai. Sơ đồ dùng Mermaid; mở bằng trình đọc Markdown hỗ trợ Mermaid, chẳng hạn giao diện repository trên GitHub.

## 1. Hiện tại có những gì?

| Thành phần | Trạng thái |
|---|---|
| Hướng dẫn Codex và skills | Có thể sử dụng để làm việc trong repo |
| Công cụ Python kiểm tra repo/commit | Có mã và unit tests, chạy được |
| Tài liệu sản phẩm và định hướng website | Có, phần đề xuất còn cần xác nhận |
| Spec và plan website fitness | Bản nháp, còn câu hỏi mở |
| `backend/`, `frontend/`, `contracts/` | Có bootstrap, API nghiệp vụ, UI và tests; OpenAPI riêng có cho health |
| Database, stack, build tool | PostgreSQL, Java 21/Maven, React TypeScript/Vite; hosting chưa chọn |

Mở thư mục trong Codex không tự khởi chạy website. Cần chạy database, backend và frontend theo hướng dẫn local.

## 2. Các file phối hợp với Codex ra sao?

`README.md` là điểm vào cho người đọc. `AGENTS.md` chứa quy tắc Codex cần tuân theo và chỉ dẫn đọc tài liệu theo nhiệm vụ. Khi sửa backend hoặc frontend, Codex còn áp dụng hướng dẫn cục bộ tương ứng.

```mermaid
flowchart TD
    Owner["Chủ dự án: mục tiêu và phản hồi"] --> Agent["Codex"]
    Rules["AGENTS.md: quy tắc chung"] --> Agent
    Local["AGENTS.md trong thư mục đang sửa"] --> Agent
    Terms["GLOSSARY.md: thuật ngữ"] --> Agent
    Docs["docs/: sản phẩm, kiến trúc, nguồn, quyết định"] --> Agent
    Specs["specs/: yêu cầu và plan"] --> Agent
    Skills[".agents/skills/: quy trình và công cụ"] --> Agent
    Agent --> Changes["Thay đổi được giao"]
    Changes --> Review["Kiểm tra và người dùng review"]
```

Sơ đồ thể hiện nguồn thông tin cho Codex. Codex đọc tài liệu và chọn skill phù hợp với nhiệm vụ; không có chương trình tự động chạy tất cả skills hoặc nạp toàn bộ tài liệu sau mỗi yêu cầu.

| Vị trí | Câu hỏi được trả lời | Ví dụ |
|---|---|---|
| `AGENTS.md` | Luôn phải tuân theo điều gì? | Tiếp tục từng bước, không tự coi bootstrap là hoàn tất sản phẩm |
| `GLOSSARY.md` | Khái niệm có nghĩa gì? | Yêu cầu tư vấn khác với đăng ký hội viên |
| `docs/product-brief.md` | Sản phẩm phục vụ ai, phạm vi nào? | Website giới thiệu và MVP tư vấn đang đề xuất |
| `docs/website-direction.md` | Nội dung và giao diện nên ra sao? | Luồng trang chủ và hướng thị giác |
| `specs/0003-fitness-website.md` | Chức năng phải đạt điều kiện nào? | FR-006: chỉ xác nhận sau khi lưu thành công |
| `specs/0003-fitness-website.plan.md` | Dự kiến xây và kiểm tra thế nào? | Ranh giới module, thứ tự thực hiện, lựa chọn còn mở |
| `docs/adr/` | Vì sao chọn cách này? | ADR 0010: stack; ADR 0011: skill frontend |
| `docs/sources/` | Yêu cầu hoặc tài liệu gốc là gì? | Nguyên văn yêu cầu người dùng |
| `docs/research/` | Đã tìm hiểu được gì, dựa trên nguồn nào? | Giới hạn truy cập fanpage, so sánh skills |
| `docs/index.md`, `docs/log.md` | Tài liệu ở đâu, thay đổi vì sao? | Mục lục và lịch sử cập nhật |

Thông tin kinh doanh chưa xác nhận không được tự điền thành dữ kiện thật. Màu và font trong design brief hiện là phương án tham khảo, chưa phải nhận diện Dino Fitness đã duyệt.

## 3. Một yêu cầu được thực hiện như thế nào?

Spec xác định kết quả cần đạt; plan ghi cách thực hiện. Người dùng review phạm vi trước khi triển khai; tài liệu được cập nhật cùng thay đổi liên quan.

```mermaid
flowchart TD
    Request["Người dùng mô tả yêu cầu"] --> Read["Codex đọc quy tắc và tài liệu liên quan"]
    Read --> Clarify["Làm rõ phạm vi và thông tin thiếu"]
    Clarify --> Spec["Viết hoặc cập nhật spec và plan khi cần"]
    Spec --> Review["Người dùng review phạm vi và hướng thực hiện"]
    Review --> Authorized{"Đã yêu cầu triển khai?"}
    Authorized -->|"Chưa"| Docs["Hoàn thiện tài liệu, chưa tạo mã ứng dụng"]
    Authorized -->|"Có"| Build["Triển khai từng phần cùng test và tài liệu"]
    Build --> Verify["Chạy kiểm tra phù hợp, review diff"]
    Verify --> Deliver["Bàn giao; commit khi được yêu cầu"]
```

Không phải sửa lỗi chính tả nào cũng cần đầy đủ các bước. [Workflow](workflow.md) quy định mức quy trình theo độ lớn thay đổi. Commit, push và triển khai không tự diễn ra sau mỗi yêu cầu.

Dino Fitness đã bắt đầu B01 bootstrap. Thương hiệu, stack và phạm vi giới thiệu + tư vấn + nhân viên quản lý hội viên đã được chọn; nghiệp vụ chi tiết và lựa chọn kỹ thuật vẫn cần review. Xem [build readiness](build-readiness.md) và [spec 0004](../specs/0004-member-management.md). Hội viên chưa có tài khoản.

## 4. Skill frontend được sử dụng thế nào?

**UI UX Pro Max** hỗ trợ lựa chọn và rà UI/UX, nằm trong `.agents/skills/ui-ux-pro-max/`:

- `SKILL.md`: khi nào dùng và quy trình sử dụng.
- `data/`: dữ liệu sản phẩm, màu sắc, typography, UX và stack.
- `scripts/search.py`: tra cứu và tổng hợp gợi ý.
- `references/`: hướng dẫn rà giao diện chi tiết.
- `LICENSE.txt`, `UPSTREAM.md`: giấy phép và nguồn/commit đã cài.

```mermaid
flowchart LR
    Brief["Brief và spec Dino Fitness"] --> Query["Truy vấn fitness / React / UX"]
    Query --> Search["search.py đọc dữ liệu cục bộ"]
    Search --> Suggestions["Gợi ý bố cục, màu, font, tương tác"]
    Suggestions --> Filter["Rà theo spec và nội dung đã xác nhận"]
    Filter --> Direction["Cập nhật định hướng website"]
```

Ví dụ chạy từ root, chỉ in kết quả, chưa tạo component hoặc CSS:

```sh
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "gym fitness landing" --design-system -p "Dino Fitness"
python -B .agents/skills/ui-ux-pro-max/scripts/search.py "form submission feedback" --stack react
```

Các truy vấn này đọc dữ liệu đã cài, không gọi mô hình bên ngoài. Kết quả không phải dữ liệu fanpage và không tự trở thành quyết định thương hiệu. Chẳng hạn, đề xuất theo dõi buổi tập dành cho app hội viên sẽ bị bỏ nếu ngoài spec website giới thiệu.

Những skills khác hỗ trợ theo nhiệm vụ: `spec` viết yêu cầu, `adr` ghi quyết định, `tdd` hướng dẫn triển khai có test, `verify` hướng dẫn xác minh. Nhóm skills trong APM được quản lý bởi `apm.yml` và lockfile; UI UX Pro Max được ghim riêng trong `UPSTREAM.md`. Xem [hướng dẫn frontend](frontend-skill-guide.md) để dùng và cập nhật.

## 5. Kiến trúc website dự kiến sau khi triển khai

Sơ đồ dưới là kiến trúc tổng thể. Luồng React → Spring Boot → PostgreSQL đã được triển khai cho health và các nghiệp vụ tư vấn/hội viên; các API riêng tư dùng session/CSRF. React hiển thị giao diện trong trình duyệt, gọi API Spring Boot. Spring Boot kiểm tra dữ liệu và giao tiếp với PostgreSQL đã được chọn cho bootstrap.

```mermaid
flowchart LR
    Visitor["Khách truy cập"] --> React["Trình duyệt: ReactJS"]
    React -->|"Gọi API"| Spring["Backend: Spring Boot"]
    Spring -->|"Đọc hoặc lưu dữ liệu"| Storage["PostgreSQL"]
    Storage -->|"Kết quả"| Spring
    Spring -->|"Phản hồi API"| React
    Contract["contracts/: tài liệu giao tiếp API"] -.-> React
    Contract -.-> Spring
```

`contracts/` mô tả request/response, quyền, validation và lỗi. Nó không phải server hay trạm trung gian mà request đi qua. Hiện có [OpenAPI health hoạt động](../contracts/bootstrap-health.openapi.yaml) và [hợp đồng nghiệp vụ draft](../contracts/fitness-api.md).

Luồng yêu cầu tư vấn dưới đây nằm trong spec bản nháp. Endpoint, payload, nơi lưu và quy trình nhân sự xử lý yêu cầu còn cần chốt.

```mermaid
sequenceDiagram
    actor Visitor as Khách truy cập
    participant UI as ReactJS
    participant API as Spring Boot
    participant Store as Nơi lưu được chọn sau
    Visitor->>UI: Nhập thông tin và đồng ý được liên hệ
    UI->>API: Gửi yêu cầu tư vấn
    API->>API: Kiểm tra dữ liệu và điều kiện tiếp nhận
    alt Dữ liệu không hợp lệ
        API-->>UI: Lỗi theo trường
        UI-->>Visitor: Giữ nội dung và chỉ rõ lỗi
    else Dữ liệu hợp lệ
        API->>Store: Lưu yêu cầu tư vấn
        alt Lưu thành công
            Store-->>API: Xác nhận đã lưu
            API-->>UI: Xác nhận đã tiếp nhận
            UI-->>Visitor: Thông báo thành công
        else Không lưu được
            Store-->>API: Lỗi lưu
            API-->>UI: Chưa tiếp nhận được
            UI-->>Visitor: Giữ nội dung, cho phép thử lại
        end
    end
```

Nếu mất kết nối API, frontend cũng giữ nội dung và báo chưa gửi thành công. Đã có màn hình nhân viên xử lý tư vấn; chưa tự động gửi email/SMS.

Khu vực nhân viên đã được triển khai để xem/xử lý tư vấn và quản lý hồ sơ/gói/kỳ hội viên. Kiến trúc và sơ đồ trên vẫn mô tả luồng công khai; private API cần đăng nhập theo [plan 0004](../specs/0004-member-management.plan.md).

## 6. Các kiểm tra tự động hoạt động ra sao?

`Makefile` gom các lệnh kiểm tra. Có make thì chạy `make check`; nếu không có, chạy hai lệnh tương đương:

```sh
python -B -m unittest discover -s tools/tests
python -B tools/check_repo.py
```

| Công cụ | Nội dung kiểm tra | Giới hạn |
|---|---|---|
| `tools/tests/` | Hành vi công cụ kiểm tra repo và commit | Chưa phải test website fitness |
| `tools/check_repo.py` | Hướng dẫn, metadata skill, cấu trúc bundle, định dạng spec | Không xác nhận nghiệp vụ hoặc chất lượng UI |
| `tools/check_commits.py` | Conventional Commits và tiêu đề PR | Không kiểm tra tính đúng của ứng dụng |
| `tools/log_add.py` | Thêm mục vào log tài liệu | Sửa file, không thuộc nhóm kiểm tra chỉ đọc |

GitHub Actions dùng `check.yml` chạy `make check` khi push hoặc có sự kiện pull request được cấu hình. `commits.yml` kiểm tra tiêu đề và commit của PR. Workflow application bổ sung build/test backend/frontend và E2E; chưa có triển khai production. `check.yml` chỉ chạy kiểm tra công cụ repo, `application.yml` chạy toàn bộ `make check`.

`make check-commits` là lệnh riêng, cần mốc nhánh remote để so sánh và không thuộc `make check`. Dữ liệu UI UX Pro Max có thể kiểm tra thêm bằng:

```sh
python -B .agents/skills/ui-ux-pro-max/scripts/validate_data.py
```

Ứng dụng bootstrap đã có các lệnh trong README, Makefile và CI. Hai lệnh Python ở trên chỉ kiểm tra công cụ repo; chạy `make check` hoặc `./tools/dev.ps1 -Task check` để bao gồm ứng dụng. E2E cần database local và chạy riêng. Bootstrap đạt không đồng nghĩa nghiệp vụ tư vấn/hội viên đã hoàn thành.

## 7. Nên mở file nào khi làm việc tiếp?

| Việc cần làm | Điểm bắt đầu |
|---|---|
| Chốt chức năng website | [Product brief](product-brief.md), [spec 0003](../specs/0003-fitness-website.md) |
| Chốt bố cục và nội dung | [Định hướng website](website-direction.md) |
| Dùng skill thiết kế | [Hướng dẫn skill](frontend-skill-guide.md) |
| Chọn kỹ thuật chi tiết, thứ tự xây | [Plan 0003](../specs/0003-fitness-website.plan.md) |
| Làm React | [Frontend README](../frontend/README.md), [AGENTS](../frontend/AGENTS.md) |
| Làm Spring Boot | [Backend README](../backend/README.md), [AGENTS](../backend/AGENTS.md) |
| Thống nhất giao tiếp hai phần | [Contracts README](../contracts/README.md) |
| Rà thay đổi chuẩn bị đã thực hiện | [Báo cáo thay đổi](fitness-setup-changes.md) |

## Sources

- [README](../README.md), [AGENTS.md](../AGENTS.md), [kiến trúc](architecture.md), [workflow](workflow.md).
- [Spec](../specs/0003-fitness-website.md), [plan](../specs/0003-fitness-website.plan.md), [ADR 0010](adr/0010-spring-boot-react.md), [ADR 0011](adr/0011-fitness-frontend-skill.md).
- [Makefile](../Makefile), [checker repo](../tools/check_repo.py), [checker commit](../tools/check_commits.py), [CI kiểm tra](../.github/workflows/check.yml), [CI commit](../.github/workflows/commits.yml).
- [SKILL.md frontend](../.agents/skills/ui-ux-pro-max/SKILL.md), [nguồn đã cài](../.agents/skills/ui-ux-pro-max/UPSTREAM.md).
