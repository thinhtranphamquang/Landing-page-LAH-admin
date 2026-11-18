# LAH Admin — Project context

Cập nhật 19/11/2026 (source nhánh hiệu năng; các mốc cloud bên dưới có ngày riêng). Đọc [bàn giao hiện trạng](docs/PROJECT_HANDOFF.md), [máy mới](docs/NEW_DEVICE_SETUP.md), [README](README.md), [design system](ADMIN_DESIGN_SYSTEM.md) và [hướng dẫn quản trị](HUONG_DAN_QUAN_TRI.md).


Đợt hiệu năng 18/11: [thay đổi, kiểm chứng và giới hạn](docs/PERFORMANCE_2026-11-18.md). Video nền dùng clip cắt sẵn, lặp toàn file; bỏ chọn mốc trong Admin. Chưa merge/deploy Production đợt này.

## Vai trò và source

Console quản trị riêng, React/Vite, tiếng Việt, CSS thủ công. Thiết kế đã được người dùng duyệt ngày 06/11; giữ sidebar/form/modal hiện tại khi bổ sung chức năng. Không sao chép bố cục nghệ sĩ của landing vào Admin.

- `src/App.jsx`: auth/session, route, data và editor state.
- `src/components/AdminUI.jsx`, `VideoBackgroundField.jsx`: giao diện chung, upload và preview toàn clip đã cắt sẵn bên ngoài Admin.
- `src/styles/workspace.css`: CSS hiện hành; `global.css` cũ không phải điểm sửa mặc định.
- `src/services/`: auth/session monitor, API/transformers, ảnh/video upload; `adminEndpoints.js` quyết định module mapping.
- `src/data/adminUi.js`, `src/utils/adminPresentation.js`: nhãn, tìm kiếm/validation/preview.

## Ranh giới dữ liệu

| Module | Hiện trạng |
| --- | --- |
| News/Music/Video | Protected CMS API, Draft/Published, dữ liệu lưu server; lỗi phải giữ form và báo lỗi |
| Store | Product CRUD server; VND, DIGITAL/PHYSICAL và availability; không fake stock/sales/draft |
| Newsletter | Danh sách server chỉ đọc, Pending/Active/Unsubscribed; không manual activate/campaign |
| Home/Gallery/Profile | Local draft/local data, chưa đồng bộ xuyên thiết bị |
| Tour | Có mapping `/tour` nhưng backend chưa mount; cần báo lỗi, không coi là server CRUD đã hoàn tất |

Auth dùng Supabase email/password và backend `/api/auth/me`. Backend app_metadata admin là thẩm quyền; không demo login/allowlist email/user_metadata/local flag. Recheck tạm lỗi giữ editor đã xác minh; 401/403/SIGNED_OUT đóng quyền. Backend kiểm tra từng request ghi.

## Video nền hiện hành

MP4/WebM ≤50 MiB, nguồn 1–1,800 giây. Người dùng cắt sẵn clip ngoài Admin; preview và landing lặp toàn bộ file. Upload TUS trực tiếp private Storage, lazy-load tus-js-client 4.3.1, progress/cancel/retry, chỉ thay URL sau complete thành công. File không cắt/nén; chưa resume qua reload hay cleanup. Save/publish là thao tác riêng sau upload.

`teaserUrl` độc lập `videoUrl` YouTube; hai field mốc legacy được xóa về null khi lưu. Thay file không đặt mốc 0–15 giây; đổi YouTube không tự thay nền. Không log/lưu signed capability vào localStorage. Private preview qua backend; public chỉ Published.

Bucket/migrations/backend đã sẵn sàng ngày 08/11; Admin PR7 đã merge main `884c74f`. Deployment của SHA này và luồng upload Production chưa được xác minh trong lượt tài liệu 08/11. Kiểm chứng 19/11 trước commit: 34/34 tests + build; browser QA ngày 18/11 dùng API/TUS fixture, chi tiết trong [báo cáo hiệu năng](docs/PERFORMANCE_2026-11-18.md). Không gọi đây là live upload acceptance.

## Chạy và triển khai

Vercel project `landing-page-lah-admin`, domain `admin.leeanhhuy.com`, Production Branch **main**. Env Vite build-time: API URL có `/api`, Supabase URL/publishable key, Public site URL. Không service-role/DB/Resend secret. `npm test`, `npm run build`; máy mới xem runbook để tránh upload nhầm cloud từ DB local.

Thông tin chung nằm trong repo này; không bắt buộc clone FE chỉ để đọc hướng dẫn. Khi sửa contract liên repo hoặc chạy backend integration, cần cả ba repo cùng cấp và đọc AGENTS tương ứng.
