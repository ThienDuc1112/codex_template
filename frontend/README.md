# Dino Fitness frontend

React **19.3.1**, TypeScript **7.0.2**, Vite **8.4.2**, Node **26.15.0**. Trang phát triển có kiểm tra kết nối backend thật, UI tiếng Việt và responsive. Đã có trang CLB, tư vấn và khu vực nhân viên; ảnh ở public/club được lưu từ link người dùng cung cấp.

```sh
npm ci
npm run dev
npm run check
```

`check` chạy Vitest, TypeScript và production build. Vite dùng 127.0.0.1:5173 và proxy `/api` tới backend 127.0.0.1:8080. `npm run preview` chỉ phục vụ build tĩnh, không có API proxy. Không đưa credential vào cấu hình client.

## E2E

Sau khi backend đã đóng gói JAR, database local đang chạy và các biến DB đã được export:

```sh
npx playwright install chromium
npm run test:e2e
```

E2E tự khởi động backend JAR và Vite, yêu cầu cổng 8080/5173 trống; không dùng lại server chưa rõ cấu hình. Trên Windows, chạy từ root `./tools/dev.ps1 -Task e2e` để nạp root `.env`. Screenshot/trace ở `test-results/`, bị Git ignore.

Thiết kế theo [website direction](../docs/website-direction.md) và [UI UX Pro Max](../docs/frontend-skill-guide.md). Dùng font fallback cục bộ, hình minh họa CSS trang trí và hai poster local đã có nguồn. Không xem poster ưu đãi cũ là bảng giá hiện hành.

Phần nhân viên theo [spec 0004](../specs/0004-member-management.md), chưa có portal hội viên. [Hướng dẫn local](../docs/local-development.md), [plan bootstrap](../specs/0005-project-bootstrap.plan.md).
