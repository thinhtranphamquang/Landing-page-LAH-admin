# LAH Admin — giao diện cho người quản lý nội dung

Từ 09/12/2026 thiết kế được thay bằng **redesign hướng A** — nguồn chuẩn là [spec redesign](docs/superpowers/specs/2026-12-08-admin-redesign-design.md) (token màu/chữ/bo góc/chuyển động). Bảng "Quy tắc giao diện" bên dưới là bản 06/11; phần màu/chữ đã bị spec thay thế, các quy tắc hành vi (form, dialog, trạng thái, accessibility, dữ liệu trung thực) vẫn áp dụng. Áp dụng cho Admin React/Vite, CSS thủ công. Không thay đổi thiết kế Public FE. Hiện trạng liên repo: [bàn giao](docs/PROJECT_HANDOFF.md).

## Mục tiêu

Người không chuyên kỹ thuật tìm được công việc cần làm, hiểu nơi lưu nội dung và nhận biết việc lưu đã thành công hay chưa. Dùng tiếng Việt, tên mục đầy đủ, một hành động chính trên mỗi màn hình, cùng một cách tìm/sửa/xóa trên các module.

## Nguồn và lựa chọn

- Đã dùng UI/UX Pro Max từ `../tools/skills/ui-ux-pro-max`. Hai truy vấn design-system trả hướng giáo dục và dashboard kỹ thuật không phù hợp hoàn toàn; không lưu nguyên khuyến nghị đó làm chuẩn LAH. Các truy vấn `error summary validation` (ux) và `forms controlled inputs` (react) khớp: dùng error summary nhận focus, lỗi bên dưới trường, label rõ và controlled inputs.
- Stitch project `projects/5515901902439872812`, màn hình `screens/31545698bd5e4deeb6139f04df9ceee2`, design system `assets/1716800dcaaf4f6793903090b2159b3f`. Generation và tải screenshot qua MCP thành công.
- Mẫu Tổng quan cung cấp bố cục sidebar chia nhóm, lime banner, quick cards và hướng dẫn ba bước. Bản triển khai được hiệu chỉnh: không có tác phẩm/triển lãm, lời bài hát, upload hoặc publish giả mà mẫu sinh ra ngoài phạm vi; trạng thái lấy từ service thực.
- CSS/JSX được viết theo stack hiện tại, không nhập nguyên HTML/Tailwind từ Stitch và không thêm UI framework.

## Quy tắc giao diện

| Hạng mục | Quy tắc |
| --- | --- |
| Màu | Theo spec redesign: ink `#141413`, canvas `#FAF9F5`, sand `#F0EEE6`, surface `#FFFFFF`, xanh LAH `#648743`, cam đất `#D97757` (bộ đếm cần xử lý) |
| Chữ | Be Vietnam Pro (giao diện), Source Serif 4 (H1, tiêu đề panel), IBM Plex Mono (mã đơn/giao dịch), Raleway chỉ cho logo; 5 cỡ 13/15/19/20/32px, không chữ < 13px, không VIẾT HOA giãn chữ |
| Điều hướng | Sidebar có icon SVG và nhãn đầy đủ, chia theo Nội dung website / Cửa hàng / Quản trị; mobile dùng dialog menu |
| Hành động | Nút chính màu tối; lưu có trạng thái chờ; xóa có xác nhận nêu tên nội dung; vùng bấm chính tối thiểu 44px |
| Danh sách | Search không dấu, trạng thái/danh mục đúng contract, 8 mục mỗi trang; bảng đổi thành card trên mobile |
| Biểu mẫu | Nhãn, dấu bắt buộc, hint; nhóm nội dung; error summary liên kết tới ô lỗi; giữ draft khi request lỗi |
| Hộp thoại | Native dialog + focus loop, Escape, trả focus về nơi mở; xác nhận bỏ thay đổi chưa lưu |
| Trạng thái | Loading, empty, no search results, server error có retry, local draft có thông báo riêng |
| Accessibility | Focus nhìn thấy, aria-current/pressed, semantic table, label liên kết input, live errors, reduced motion |

## Tính trung thực của dữ liệu

Không có doanh thu, đơn hàng, hoạt động hoặc tồn kho mẫu trên Dashboard. Đếm nội dung chỉ khi service đã tải được; lỗi không được đổi thành số 0 như thể dữ liệu hợp lệ. Store hiện dùng giá nguyên VND và DIGITAL/PHYSICAL theo quyết định đã chốt.

Home/Gallery/Profile còn local draft. News/Music/Video đã có protected CMS server, Draft/Published; Newsletter đọc server và không có manual edit/activate. Tour có mapping nhưng backend chưa mount. Store giữ service/transformer/API; đổi nhãn Việt không đổi enum nội bộ hoặc ID. Video có upload/chọn loop trong form hiện hành; xem hướng dẫn quản trị, không tự redesign toàn Admin.

## File và kiểm thử

- `src/App.jsx`: auth/session, tải dữ liệu, routing và cảnh báo rời trang chưa lưu.
- `src/components/AdminUI.jsx`: shell, login, dashboard, danh sách, biểu mẫu, profile, hướng dẫn.
- `src/data/adminUi.js`: nhãn tiếng Việt và hint; `src/utils/adminPresentation.js`: tìm kiếm, validation, URL preview, thông báo lỗi.
- `src/styles/workspace.css`: style hiện hành; token màu/chữ/bóng ở `:root` (không dùng mã màu hay cỡ chữ lẻ ngoài token); style theo từng màn nằm trong các khối "Redesign giai đoạn 1–5" ở cuối file (QA giai đoạn 6 ngày 09/12/2026). `global.css` cũ đã xoá 09/12/2026.
- `VITE_PUBLIC_SITE_URL`: URL Public FE cho link/ảnh tương đối; cấu hình đúng trước staging/production.
- Baseline thiết kế 04/11: build và 22 tests đạt. Browser QA: desktop/mobile 375/768/1024/1440px; Supabase session thật + DB local; create/edit/reload/delete, Public phản ánh dữ liệu, giữ draft khi 503, empty/error/retry, modal focus, signed-out gate và local draft CRUD. Bộ video 07/11: 35 tests + build; xem handoff cho phạm vi fixture và phần chưa nghiệm thu cloud.
- Artifact QA trong `output/playwright/` được ignore. Đây là kiểm tra local, chưa phải nghiệm thu staging/production hoặc usability test với người nhận bàn giao thực tế.
