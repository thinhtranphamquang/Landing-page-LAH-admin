# Plan: triển khai redesign Admin LAH

Ngày: 08/12/2026 · Spec: [`2026-12-08-admin-redesign-design.md`](../specs/2026-12-08-admin-redesign-design.md) · Trạng thái: **spec + mockup đã duyệt 09/12, hướng A "gần Anthropic"** (chưa code)

Mỗi giai đoạn là một nhánh `claude/admin-redesign-<phần>` + một PR riêng vào `main` (Production Branch), để có thể dừng/rollback từng phần. Không tự merge/deploy; người dùng duyệt từng PR trên Preview Vercel.

## Giai đoạn 0 — Chốt thiết kế (không code)

1. ~~Người dùng trả lời 4 câu hỏi~~ — đã chốt 08/12 (spec mục 10).
2. (Tuỳ chọn) Mockup HTML tĩnh trang Đơn hàng với dữ liệu giả lập trong `output/redesign-mockup/` (đã ignore), dùng đúng token; người dùng duyệt trước khi sửa code thật.
3. Cập nhật `AGENTS.md` (bỏ câu "không tự redesign", trỏ tới spec) và viết lại `docs/ADMIN_DESIGN_SYSTEM.md` theo token mới.

## Giai đoạn 1 — Nền tảng (rủi ro thấp, hiệu quả lớn nhất)

Sửa ngay P1, P2, P3, P6 mà chưa đổi bố cục.

- `index.html`: đổi link Google Fonts sang Be Vietnam Pro 400/500/600 + Source Serif 4 400/500 + IBM Plex Mono 400/500 (`display=swap`); Raleway 800 chỉ `text=lah.` cho logo.
- `workspace.css`: viết lại `:root` theo token hướng A (màu kem/mực, 5 cỡ chữ, serif cho H1/tiêu đề panel, spacing, radius viên thuốc cho nút); `body` dùng `lining-nums tabular-nums`; thay mọi `font-size` lẻ bằng token gần nhất (8–12px → `--t-sm`); thay hex lẻ bằng token.
- `.panel` có padding mặc định 24px; thêm `.panel--flush` cho panel chứa bảng; thêm CSS còn thiếu cho `.order-detail`, `.order-facts`, `.order-lines`, `.order-resolve`.
- Class `.mono` cho mã đơn / nội dung chuyển khoản / mã giao dịch.
- Xoá `src/styles/global.css` (đã xác nhận không còn import).
- Kiểm chứng: `npm test`, `npm run build`, grep cỡ chữ/hex; QA trình duyệt mọi trang ở 375/1440px.

- Chuyển động theo spec mục 6.1 (transition nút/hàng/nav, `prefers-reduced-motion`); hiệu ứng panel chi tiết và toast làm ở giai đoạn 2–3.

## Giai đoạn 2 — Khung (shell)

- `AppShell` trong `AdminUI.jsx`: bỏ subtitle logo, nhãn nhóm chữ thường, bỏ chấm active, bỏ card "Mới bắt đầu?", chuyển Đăng xuất vào menu tài khoản; topbar chứa H1 (bỏ breadcrumb + `PageHeader` lớn, `PageHeader` còn lại phần hành động); bỏ footer.
- `src/data/adminUi.js`: rút `navigation` theo quyết định câu hỏi 1 (route giữ nguyên trong `adminRoutes.js`).
- Badge số đơn cần kiểm tra cạnh "Đơn hàng" (gọi `ordersApi.listOrders({ status: "NEEDS_REVIEW" })`; lỗi → không hiện).
- Test: cập nhật/ thêm test trong `tests/adminModules.test.js` cho danh sách nav và việc route ẩn vẫn phân giải được.

## Giai đoạn 3 — Đơn hàng

- Tách `OrdersPage.jsx` thành `OrdersTable`, `OrderDetail`, `UnmatchedTransactions` (cùng file hoặc thư mục `components/orders/`), không đổi `ordersApi`/`ordersApiCore`.
- Master–detail ≥ 1280px; < 1280px chi tiết thay thế danh sách, giữ bộ lọc khi quay lại.
- Hàng bảng bấm được (ô đầu vẫn là `<button>` cho bàn phím), hàng chọn có `aria-selected` + viền trái.
- Chi tiết theo thứ tự ở spec 7.1; "Đổi email" trong `<details>`, mở sẵn khi email gần nhất `BOUNCED`; giữ `window.confirm` hiện có (hoặc thay bằng `Modal` có sẵn).
- Helper định dạng ngày giờ ngắn (`dd/mm/yyyy HH:mm`) vào `src/utils/adminPresentation.js` + unit test.
- Kiểm chứng: `npm test`, build; QA local với BE + DB local có đơn mẫu ở các trạng thái (PENDING, PAID, FULFILLED, NEEDS_REVIEW, email BOUNCED). Không gửi email thật, không thao tác đơn Production.

## Giai đoạn 4 — Danh sách nội dung + Editor

- `CollectionPage`: chuẩn hoá theo `DataTable`, nút "Thêm …" lên topbar, menu "…" cho Xoá (giữ xác nhận nêu tên).
- `Editor`: form 1 cột ≤ 640px, cột phải "Xuất bản" ≥ 1180px, thanh hành động sticky, nhóm field bằng tiêu đề section. Giữ nguyên toàn bộ logic dirty/draft/error summary/upload.
- `VideoBackgroundField`, `StoreDigitalAssetField`: chỉ đổi style.
- Kiểm chứng: test hiện có + QA create/edit/delete/discard trên DB local cho News, Music, Video, Store; giữ draft khi BE trả 503.

## Giai đoạn 5 — Tổng quan, Người đăng ký, Hướng dẫn, Đăng nhập

- `DashboardPage`: panel "Cần xử lý" + danh sách module có số Published/Draft (lỗi → "Không tải được").
- Newsletter, Settings/Hướng dẫn, `LoginPage` theo spec 7.5.
- Cập nhật `docs/HUONG_DAN_QUAN_TRI.md` nếu vị trí nút/menu thay đổi (đăng xuất, menu ẩn).

## Giai đoạn 6 — QA và bàn giao

- Viewport 375/768/1024/1280/1440; bàn phím toàn bộ luồng; reduced motion; Lighthouse a11y ≥ 95 (Đăng nhập, Tổng quan, Đơn hàng).
- Đối chiếu 7 tiêu chí ở spec mục 9; ảnh chụp trước/sau vào `output/playwright/` (ignore).
- Cập nhật `CHANGELOG.md`, dòng Admin trong `docs/PROJECT_HANDOFF.md` (đồng bộ 3 repo), ghi rõ test đã chạy và giới hạn (QA local ≠ nghiệm thu Production).

## Phân việc Claude / Codex

| Việc | Ai |
| --- | --- |
| Spec, token, bố cục shell, Orders master–detail, Editor layout, review mọi diff | Claude |
| Giai đoạn 1: thay cỡ chữ/hex lẻ sang token, xoá `global.css` (cơ học, theo bảng token) | Codex `gpt-6.2-astra`, effort `medium`, `workspace-write`, nhánh riêng |
| Unit test helper ngày giờ, test nav | Codex, effort `medium` |
| Review lần hai trước mỗi PR | Codex `read-only`, effort `high` |

## Rủi ro

- **Hồi quy hành vi form/upload** khi đổi markup Editor → chỉ đổi wrapper/class, không đụng handler; QA đủ luồng draft/503.
- **Font mới tải chậm** → `display=swap`, preconnect sẵn; fallback `system-ui`.
- **Ẩn mục nav** làm người quen tay bối rối → cập nhật hướng dẫn quản trị cùng PR.
- QA dùng session Supabase thật: người dùng tự đăng nhập trong trình duyệt; agent không nhập mật khẩu.
