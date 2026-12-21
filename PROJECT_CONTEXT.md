# LAH Admin — Project context

Cập nhật 27/11/2026. Trạng thái Production/cloud nằm trong handoff; file này mô tả source và ranh giới Admin. Đọc [bàn giao hiện trạng](docs/PROJECT_HANDOFF.md), [máy mới](docs/NEW_DEVICE_SETUP.md), [README](README.md), [ghi chú phát triển](docs/DEVELOPMENT_NOTES.md), [design system](docs/ADMIN_DESIGN_SYSTEM.md) và [hướng dẫn quản trị](docs/HUONG_DAN_QUAN_TRI.md).


Báo cáo theo đợt (lịch sử, đã lên Production): [hiệu năng 18/11](docs/history/PERFORMANCE_2026-11-18.md); tối ưu media 25–26/11 ở BE `docs/history/PERFORMANCE_2026-11-25.md`.

## Vai trò và source

Console quản trị riêng, React/Vite, tiếng Việt, CSS thủ công. Thiết kế đã được người dùng duyệt ngày 06/11; giữ sidebar/form/modal hiện tại khi bổ sung chức năng. Không sao chép bố cục nghệ sĩ của landing vào Admin.

- `src/App.jsx`: auth/session, route, data và editor state.
- `src/components/AdminUI.jsx`: giao diện chung. `VideoBackgroundField.jsx`: nén và upload teaser, preview lặp toàn clip. `OrdersPage.jsx`: Đơn hàng. `StoreDigitalAssetField.jsx`: PDF/YouTube của sản phẩm số.
- `src/styles/workspace.css`: CSS hiện hành (token redesign ở `:root`); `global.css` cũ đã xoá 09/12/2026.
- `src/services/`: auth/session monitor, API/transformers, ảnh/video upload (`videoOptimizer.js` nén bằng Mediabunny), đơn hàng (`ordersApi*`); `adminEndpoints.js` quyết định module mapping.
- `src/data/adminUi.js`, `src/utils/adminPresentation.js`: nhãn, tìm kiếm/validation/preview.

## Ranh giới dữ liệu

| Module | Hiện trạng |
| --- | --- |
| News/Music/Video | Protected CMS API, Draft/Published, dữ liệu lưu server; lỗi phải giữ form và báo lỗi |
| Store | Product CRUD server, chỉ sản phẩm số (từ 25/11 form tự lưu `DIGITAL`); VND, availability, upload ảnh, PDF riêng tư, nhãn "Thiếu PDF"; không fake stock/sales/draft |
| Đơn hàng | `/api/admin/orders`: danh sách/chi tiết (kèm SĐT, phương thức SePay/VietQR), reconcile, gửi lại email, resolve; giao dịch thanh toán |
| Newsletter | Danh sách server chỉ đọc, Pending/Active/Unsubscribed; không manual activate/campaign |
| Home/Gallery/Profile | Local draft/local data, chưa đồng bộ xuyên thiết bị |
| Tour | Có mapping `/tour` nhưng backend chưa mount; cần báo lỗi, không coi là server CRUD đã hoàn tất |

Auth dùng Supabase email/password và backend `/api/auth/me`. Backend app_metadata admin là thẩm quyền; không demo login/allowlist email/user_metadata/local flag. Recheck tạm lỗi giữ editor đã xác minh; 401/403/SIGNED_OUT đóng quyền. Backend kiểm tra từng request ghi.

## Video nền hiện hành

Teaser là clip 10–20 giây do người dùng chọn sẵn. Admin nén ngay trong trình duyệt bằng Mediabunny (cần Chrome/Edge) thành MP4 H.264 faststart, không audio, ≤ 15 MiB, rồi upload TUS (tus-js-client 4.3.1, lazy-load) thẳng vào bucket private `lah-cms-video` bằng ticket của BE; có progress/cancel/retry, chỉ thay URL sau khi `complete` thành công. BE chốt chặn lại định dạng/kích thước/thời lượng. Upload không tự lưu hay xuất bản. Bản ghi WebM/≤ 50 MiB cũ vẫn hợp lệ.

`teaserUrl` độc lập với `videoUrl` YouTube; hai field mốc legacy được xoá về null khi lưu; preview và landing lặp toàn bộ clip. Đổi link YouTube không tự thay nền. Không log/lưu signed capability vào localStorage. Khi Published, BE đồng bộ teaser/ảnh sang bucket public `lah-public-media` (CDN); Admin vẫn xem qua route private.

## Chạy và triển khai

Vercel project `landing-page-lah-admin`, domain `admin.leeanhhuy.com`, Production Branch **main**. Env Vite build-time: API URL có `/api`, Supabase URL/publishable key, Public site URL. Không service-role/DB/Resend secret. `npm test`, `npm run build`; máy mới xem runbook để tránh upload nhầm cloud từ DB local.

Thông tin chung nằm trong repo này; không bắt buộc clone FE chỉ để đọc hướng dẫn. Khi sửa contract liên repo hoặc chạy backend integration, cần cả ba repo cùng cấp và đọc AGENTS tương ứng.
