# Changelog — LAH Admin

## 2026-12-21 — Sắp xếp lại cấu trúc thư mục

- Chuyển `ADMIN_DESIGN_SYSTEM.md`, `HUONG_DAN_QUAN_TRI.md` vào `docs/`; `PERFORMANCE_2026-11-18.md` vào `docs/history/`; sửa link. Đồng bộ handoff/hướng dẫn máy mới với FE.
- Kiểm tra: `npm test` 59/59, build, link Markdown hợp lệ. Chưa deploy.
## 2026-12-21 — Gỡ email admin khỏi tài liệu

- `docs/DEVELOPMENT_NOTES.md`: bỏ email tài khoản admin (repo public); quyền vẫn do `app_metadata.role` quyết định. Đồng bộ dòng `reports/` trong handoff với BE.

## 2026-12-09 — Redesign giai đoạn 6: QA và bàn giao

- Đối chiếu spec mục 9:
  - (1) mọi `font-size` dùng token; logo dùng `--logo-size`; tiêu đề topbar trên điện thoại đổi 26px → `--t-lg`.
  - (4) gom 15 mã màu/rgba lẻ về token mới ở `:root`: `--hover`, `--selected`, `--warn-soft`, `--danger-hover`, `--topbar-bg`, `--shadow-pop`, `--shadow-modal`, `--backdrop`.
  - (7) `workspace.css` 1.463 dòng (< 1.500), `global.css` đã xoá.
  - Bỏ rule `.brand-mark` 42px không còn dùng.
- Lỗi bố cục tìm bằng script đo tự động (9 trang × 375/768/1024/1280/1440px, harness dữ liệu giả), sau đó xác nhận lại trên Production với session thật:
  - Âm nhạc 768–1024px: bảng tràn ngang, nút Sửa bị cắt. Ẩn cột "Nền tảng nghe nhạc" ở 681–1279px.
  - Video 768–1024px: tên video bị ép còn 6–14px. Ẩn cột link video ở 681–1279px; cột tên tối thiểu 200px.
  - Sản phẩm, Người đăng ký ở 375px: ô lọc bị ép còn 13–40px và tràn ngang. Ô lọc nay xuống hàng riêng (`flex: 1 1 140px`).
  - Đơn hàng ở 1280–1439px:
    - Cột chi tiết 400px luôn chiếm chỗ, làm bảng chật: cắt nhãn trạng thái, "Tạo lúc", nút Tải lại xuống 2 dòng.
    - Sửa: chưa chọn đơn thì bảng dùng hết chiều ngang; khi xem chi tiết thì ẩn cột "Tạo lúc" và rút gọn cột khách hàng.
    - Bảng "Giao dịch chưa khớp đơn" cuộn ngang trong panel.
    - Nút trong thanh công cụ không xuống dòng.
  - Header bảng danh sách có class `c-<cột>` để CSS ẩn đúng cột.
- Truy cập:
  - Huy hiệu số đơn cần kiểm tra: chữ trắng trên `--clay` chỉ đạt 3,12:1. Đổi sang chữ `--ink`.
  - Script kiểm tra 9 trang: không có nút/link thiếu tên, ô nhập thiếu nhãn, ảnh thiếu alt, nhảy cấp tiêu đề hay trùng id; mỗi trang đúng 1 H1; mọi chữ đạt tương phản WCAG AA.
  - Thứ tự Tab hợp lý (link bỏ qua menu → topbar → công cụ → từng dòng).
  - Có style focus cho nút/link/ô nhập; giảm chuyển động tắt mọi animation.
  - Chưa chạy Lighthouse: cần tải công cụ ngoài.
- Production với session thật (09/12, bản `main` `b9c00cd`, trước bản QA này):
  - 8 trang tải đủ dữ liệu, không báo lỗi.
  - Sửa CORS Sản phẩm (PR #34) xác nhận trên trình duyệt đã nhiễm cache của website.
  - Tổng quan hiện đúng "1 giao dịch chưa khớp đơn".
  - Ở 1440px không tràn; các lỗi ở 375/1024px khớp với lỗi đã sửa ở trên.
  - Không thao tác ghi dữ liệu.
- Giới hạn:
  - Bản QA này chưa deploy.
  - Kiểm tra bàn phím dùng phím giả lập trong trình duyệt nhúng.
  - `/api/tour` vẫn trả 404 mỗi lần tải: module Lịch diễn ẩn nhưng vẫn được đọc; có sẵn từ trước.
- Kiểm tra: `npm test` 59/59, `npm run build` đạt.

## 2026-12-09 — Sửa lỗi CORS khi tải Sản phẩm

- Triệu chứng: trang Sản phẩm trên Production báo "Không kết nối được tới máy chủ"; DevTools báo `CORS error` cho `GET /api/products`, các trang khác bình thường.
- Nguyên nhân (đã tái hiện trên Chrome): admin đọc danh sách sản phẩm qua endpoint công khai `/api/products`, cùng URL với website. Sau khi mở website (`www.leeanhhuy.com`), trình duyệt lưu cache phản hồi có `Access-Control-Allow-Origin: https://www.leeanhhuy.com`; khi admin gọi lại cùng URL, Chrome xác thực lại bằng bản cache đó và giữ header của website → chặn vì sai origin. `Vary: Origin` của BE không ngăn được (thử `cache: "no-cache"` vẫn lỗi; `no-store` hoặc URL khác thì đạt). Các module khác dùng `/api/admin/...` (`no-store`) nên không bị.
- Sửa: `fetchAdminItems` thêm tham số `_=<thời điểm>` vào mỗi lần đọc danh sách, nên admin không bao giờ dùng chung cache với website (cũng không làm bẩn cache của website). Backend bỏ qua tham số lạ. Test mới trong `tests/storeApi.test.js`.
- Kiểm tra: `npm test` 59/59, `npm run build`; BE `baseline`/`cms`/`newsletter` test (import `adminApiCore`) 38/38. Tái hiện lỗi và xác nhận URL có tham số trả 200 trên trình duyệt sạch đã nhiễm cache; chưa thử bản build mới với session thật, chưa deploy.

## 2026-12-09 — Redesign giai đoạn 5: Tổng quan, Hướng dẫn, Đăng nhập + lỗi tải danh sách

- Lỗi "Chưa tải được nội dung" ở Sản phẩm (Production, 09/12): kiểm tra `GET /api/products` trả 200 (~210 ms), CORS từ admin đạt, dữ liệu qua được transform của admin, không có runtime error BE trong 24 giờ. Nguyên nhân nhiều khả năng là lỗi tạm thời (quá 9 s khi BE khởi động lạnh hoặc mạng); admin trước đây nuốt lỗi nên không thấy lý do. `adminApiCore.js`: `fetchAdminItems` tự thử lại 1 lần với lỗi tạm thời (timeout, mất mạng, 5xx; không thử lại 401/403/4xx) và trả `message` nêu lý do (`loadErrorMessage`); trạng thái lỗi hiện lý do đó. Test mới trong `tests/storeApi.test.js`.
- Nút tải lại (danh sách và Đơn hàng): đổi từ nút chỉ có icon sang nút chữ "Tải lại" + icon mũi tên tròn một đầu, xoay khi đang tải (tắt khi giảm chuyển động).
- Tổng quan (spec mục 7.4): "Cần xử lý" đếm đơn cần kiểm tra, giao dịch chưa khớp đơn, sản phẩm số thiếu file PDF (lỗi tải hiện "Không tải được…", không hiện 0); "Nội dung website" liệt kê Bài viết/Âm nhạc/Video/Sản phẩm với số theo trạng thái. Chưa có mục email bị trả về vì BE chưa có API tổng hợp.
- Hướng dẫn: thẻ tài khoản + Đăng xuất, "Bắt đầu nhanh", câu hỏi thường gặp cập nhật (bỏ câu về bản nháp cục bộ và câu sản phẩm đã cũ). Đăng nhập: một thẻ giữa màn hình, nút hiện/ẩn mật khẩu, liên kết về website.
- Người đăng ký: cột Email, Trạng thái, Ngày đăng ký (giờ đầy đủ ở tooltip); bỏ nhãn nguồn dữ liệu và dòng ghi chú chỉ đọc (đưa vào mô tả trang). Nhãn Đã xác nhận màu xanh, Chờ xác nhận/Bản nháp màu cam.
- `workspace.css`: xoá CSS cũ của đăng nhập, welcome, quick action, dashboard, settings, FAQ; thêm khối "Redesign giai đoạn 5".
- Kiểm tra: `npm test` 58/58, `npm run build` đạt. Harness cục bộ dữ liệu giả (Tổng quan, Hướng dẫn, Đăng nhập, Người đăng ký, Sản phẩm) ở 1440px và 375px, không tràn ngang. Chưa QA với session thật, chưa deploy; chưa tái hiện được lỗi tải trên Production nên chưa chứng minh bản sửa xử lý đúng ca thực tế.

## 2026-12-09 — Redesign giai đoạn 4: danh sách nội dung + trình soạn

- Danh sách Bài viết/Âm nhạc/Video/Sản phẩm (`CollectionPage`, spec mục 7.2): nút "Thêm …" lên topbar (điện thoại: nút +); tìm kiếm, lọc trạng thái, danh mục (Sản phẩm, nay là ô chọn có số lượng) và tải lại trên một hàng ngoài panel; bỏ tiêu đề panel, nhãn "Đã kết nối" và dòng mẹo chung. Bảng: ảnh 40px + tên (bấm tên hoặc cả dòng để sửa), nút "Sửa" và menu "…" chứa Xóa (xác nhận nêu tên giữ nguyên); dưới 680px thành thẻ. Phân trang 8 mục, chỉ hiện nút khi có hơn 1 trang.
- Trình soạn (spec mục 7.3): form 1 cột tối đa 640px; từ 1180px thêm cột phải 320px gồm "Xuất bản" (trạng thái) và "Ảnh" (đường dẫn, tải ảnh, xem trước). Nhóm trường bằng tiêu đề section (bỏ số 01/02). Thanh Hủy/Lưu dính đáy giữ nguyên. Logic dirty/draft/error summary/upload, `VideoBackgroundField`, `StoreDigitalAssetField` không đổi (chỉ style).
- Hộp thoại bỏ dòng "LAH · Không gian quản lý"; tiêu đề serif. Nhãn Bản nháp màu cam theo spec. Sửa focus dự phòng khi đóng hộp thoại về `.topbar-title`.
- `workspace.css`: xoá toàn bộ CSS cũ của danh sách/trình soạn/field (kể cả trong media query) và viết lại ở khối "Redesign giai đoạn 4"; file giảm từ 2.483 dòng (trước giai đoạn 3) còn khoảng 2.000.
- Kiểm tra: `npm test` 57/57, `npm run build` đạt. Harness cục bộ dữ liệu giả (Bài viết, Sản phẩm, Video) ở 1440px và 375px: menu "…" (Escape trả focus), mở trình soạn bằng dòng, báo lỗi + error summary nhận focus, hộp "Bỏ thay đổi", không tràn ngang. Chưa QA tạo/sửa/xóa với DB local và session thật, chưa deploy. `HUONG_DAN_QUAN_TRI.md` cập nhật vị trí nút Thêm, Xóa, Xuất bản, Ảnh.

## 2026-12-09 — Redesign giai đoạn 3: Đơn hàng

- `OrdersPage.jsx` viết lại theo spec mục 7.1: danh sách + chi tiết cột phải 400px (≥ 1280px; dưới đó chi tiết mở thay danh sách, nút "Danh sách đơn" quay lại và trả focus về dòng đã chọn). Bảng: cả dòng bấm được, dòng đang chọn có vạch mực, ngày ngắn (giờ đầy đủ ở tooltip); dưới 680px thành thẻ. Chi tiết: mã đơn mono + nút sao chép, lý do cần kiểm tra, khung xử lý, hành động, thông tin đơn, sản phẩm, thanh toán, dòng thời gian email (mới nhất trên), "Đổi email nhận hàng" gấp gọn (tự mở khi email gần nhất bị trả về). API và hộp xác nhận giữ nguyên.
- `adminPresentation.js`: thêm `formatDateTime` (giờ Việt Nam, dạng `04/12/2026 13:32`, tuỳ chọn ngắn/giây) + test. `AdminUI.jsx`: thêm icon `back`, `copy`.
- `workspace.css`: xoá CSS đơn hàng cũ (`.link-button`, `.order-detail`, `.order-resolve`, khối lề 24px giai đoạn 1); thêm khối "Redesign giai đoạn 3". Chuyển động chỉ khi mở chi tiết/gấp mở, tắt khi giảm chuyển động.
- Kiểm tra: `npm test` 57/57, `npm run build` đạt. Harness cục bộ dữ liệu giả ở 1440px, 1024px, 375px (không tràn ngang, mở/quay lại chi tiết, focus). Chưa QA với session thật, chưa deploy. `HUONG_DAN_QUAN_TRI.md` cập nhật mục Đơn hàng.

## 2026-12-09 — Redesign giai đoạn 2: khung

- `AppShell` (`AdminUI.jsx`): tiêu đề trang (H1, serif) chuyển lên topbar, bỏ breadcrumb; menu tài khoản mới (email, Hướng dẫn, Đăng xuất; Escape/bấm ngoài để đóng) thay avatar "LAH" và nút Đăng xuất dưới sidebar; bỏ card "Mới bắt đầu?", subtitle cạnh logo, chấm mục đang chọn và footer. Số đơn "Cần kiểm tra" hiện cạnh Đơn hàng (lỗi tải hoặc 0 thì ẩn).
- `PageHeader` chỉ còn mô tả + hành động; focus sau khi chuyển trang vào `.topbar-title` (`App.jsx`).
- `adminUi.js`: menu bỏ Trang chủ, Lịch diễn, Thư viện ảnh, Hồ sơ nghệ sĩ (route giữ nguyên); "Cài đặt & hướng dẫn" đổi tên thành "Hướng dẫn". Test mới trong `tests/adminModules.test.js`.
- `workspace.css`: xoá rule của các phần tử đã bỏ; thêm khối "Redesign giai đoạn 2". `HUONG_DAN_QUAN_TRI.md` cập nhật vị trí Đăng xuất và menu.
- Kiểm tra: `npm test` 56/56, `npm run build`. Xem qua harness cục bộ dữ liệu giả ở 1440px và 375px. Chưa QA với session thật. Đã merge vào `main` (PR #29).

## 2026-12-09 — Redesign giai đoạn 1: nền tảng hướng A

- Thiết kế mới theo [spec](docs/superpowers/specs/2026-12-08-admin-redesign-design.md) và [plan](docs/superpowers/plans/2026-12-08-admin-redesign.md) người dùng duyệt 09/12 (hướng A, phong cách gần anthropic.com; chỉ lấy phong cách, không dùng font/logo/tài sản của Anthropic). `AGENTS.md`, `ADMIN_DESIGN_SYSTEM.md`, `PROJECT_CONTEXT.md` cập nhật theo.
- `index.html`: Be Vietnam Pro (giao diện), Source Serif 4 (H1, tiêu đề panel), IBM Plex Mono (mã đơn); Raleway chỉ tải `text=lah.` cho logo.
- `workspace.css`: token mới ở `:root` (kem/mực, 5 cỡ chữ 13–32px, số lining + tabular toàn app); mọi cỡ chữ lẻ và màu hex lẻ quy về token; nút/nhãn bo tròn, nhãn không chấm; khối "Redesign giai đoạn 1" cuối file ghi đè style cũ. Sửa chữ dính sát lề trái ở chi tiết đơn và "Giao dịch chưa khớp đơn" (thêm lề 24px).
- `OrdersPage.jsx`: mã đơn và nội dung chuyển khoản dùng font mono. Xoá `src/styles/global.css` (không còn import).
- Kiểm tra: `npm test` 55/55, `npm run build` đạt (cảnh báo chunk/mediabunny có sẵn). Xem trang đăng nhập trên dev server; trang Đơn hàng qua harness cục bộ với dữ liệu giả ở 1440px và 375px. Chưa QA với session thật/DB local. Đã merge vào `main` (PR #28).
- Giới hạn: khung (breadcrumb, menu, footer), bảng đơn trên mobile và các trang khác chưa đổi bố cục — thuộc giai đoạn 2–5.

## 2026-12-08 — Đổi email nhận hàng và hiện email bị trả về

- `OrdersPage.jsx`: chi tiết đơn đã thanh toán có mục "Đổi email nhận hàng" (email mới, ghi chú bắt buộc, hộp xác nhận) gọi `ordersApi.changeEmail` → `POST /admin/orders/:id/customer-email`. Email có `errorCode=BOUNCED` hiện "Bị trả về (địa chỉ không nhận thư)". Bỏ chữ "VietQR" khỏi tiêu đề trang và mục giao dịch.
- Kiểm tra: `npm test` 55/55, build. Đã lên Production (`main` `710ada6`, PR #26); người dùng đã thử đổi email trên Production ngày 08/12.

## 2026-11-30 — Báo đúng lý do không xoá được sản phẩm đã bán

- `mutationMessage` (`src/utils/adminPresentation.js`): khi BE trả 409 `PRODUCT_HAS_ORDERS` thì hiện thông báo của server (chuyển sang Hết hàng thay vì xoá) thay cho câu "Sản phẩm này đã tồn tại". Gỡ PDF đã hiện thông báo server qua `ordersApiCore`.
- Kiểm tra: `npm test` 54/54, build. Chưa deploy.

## 2026-11-30 — Quy tắc commit

- `AGENTS.md`: thêm quy tắc Conventional Commits và yêu cầu mọi nội dung đưa lên GitHub (commit, tên nhánh, PR, comment review) viết bằng tiếng Anh; tài liệu trong repo vẫn tiếng Việt. Quy tắc giống nhau ở ba repo.
- Chỉ tài liệu: không đổi runtime. Kiểm tra diff và secret; không chạy lại app suites.

## 2026-11-27 — Dọn docs lỗi thời (P1)

- `docs/NEW_DEVICE_SETUP.md` (giống nhau ở ba repo): bỏ SHA lịch sử, nhắc `CLAUDE.md`/`docs/history/`, thêm nhóm env checkout/media.
- Cập nhật `PROJECT_CONTEXT.md` (Đơn hàng, Store digital-only, video nén Mediabunny ≤ 15 MiB, CDN), `README.md` (phạm vi hiện tại, đánh dấu các mục theo ngày là lịch sử) và `HUONG_DAN_QUAN_TRI.md` (thêm sản phẩm số + PDF, Đơn hàng, tải video nền 10–20 giây trên Chrome/Edge).
- Chỉ tài liệu/tệp không dùng ở runtime. Kiểm tra link/path, file chung và secret; không chạy lại app suites.

## 2026-11-27 — Cấu trúc docs cho agent

- `docs/PROJECT_HANDOFF.md` viết lại thành snapshot hiện trạng (ghi đè, không ghi nối tiếp); nhật ký cũ chuyển sang `docs/history/PROJECT_HANDOFF_LOG_2026-11.md` (thêm ghi chú lưu trữ, đóng băng, giống nhau ở ba repo).
- Thêm `CLAUDE.md` track trong repo, chỉ nạp `@AGENTS.md`; thêm quy tắc cập nhật handoff vào AGENTS.
- Chỉ tài liệu: không đổi runtime, env, cloud hay CMS. Kiểm tra link/path, đồng nhất file chung và secret; không chạy lại app suites.

## 2026-11-08 — Bàn giao dự án và thiết lập máy mới

- Bổ sung/cập nhật AGENTS, PROJECT_CONTEXT, docs/PROJECT_HANDOFF và docs/NEW_DEVICE_SETUP để phiên mới có đủ context ngay trong Git, không phụ thuộc lịch sử chat/file root máy cũ.
- Đồng bộ trạng thái tính năng đã merge, Storage/migration đã áp dụng và giới hạn nghiệm thu video Production; chỉnh mô tả scaffold/API/auth lỗi thời. Các mục cũ bên dưới là lịch sử theo ngày, không phải yêu cầu chạy lại migration/merge.
- Chỉ tài liệu: không đổi runtime, secrets, dữ liệu CMS hoặc cấu hình cloud. Kiểm tra diff/link/path/scripts và dữ liệu nhạy cảm; không chạy lại app suites. Git merge không thay thế live video acceptance.

## 2026-11-08 — Chuẩn bị PR quản lý video nền

- Người dùng đã duyệt thử local và yêu cầu commit/push/tạo PR trên nhánh `codex/video-background-upload`. Bản này gồm upload, chọn hai mốc và xem thử đoạn lặp trong form Video.
- Build + 35/35 tests, browser 13/13 luồng chính + 5/5 tình huống upload đã đạt trước lượt đóng gói tài liệu này; Auth/Storage QA là giả lập. Không triển khai Production hoặc đưa fixture/tài khoản test vào Git.
- Chỉ merge Admin sau khi bucket/migrations và backend mới đã sẵn sàng; Production Admin dùng main nên merge sẽ kích hoạt deployment.

## Chưa phát hành — 2026-11-07 — Upload video và chọn đoạn lặp

- Bổ sung khu vực Video nền trong editor hiện có: upload MP4/WebM 50 MB bằng TUS chia khối6MiB, retry, tiến trình và hủy; kiểm tra loại/size/thời lượng trước upload. Giữ bản cũ khi thất bại. Không thay thiết kế chung, auth hoặc upload ảnh.
- Xem video, nhập hoặc lấy thời điểm hiện tại cho bắt đầu/kết thúc, hiển thị độ dài và phát thử đoạn lặp1–60giây. Lưu số giây vào API, giữ qua reload; thay file reset mốc, bỏ nền xóa cả mốc. Không cắt/transcode file trên server.
- tus-js-client4.3.1 được ghim phiên bản và lazy-load, không lưu signed token/URL upload vào localStorage. Cần backend/migration/kho video mới trước khi triển khai. Chưa commit/push/PR/deploy.

## Chưa phát hành — 2026-11-07 — Hướng dẫn clip nền landing

- Cập nhật hint của teaserUrl và hướng dẫn quản trị theo nền MP4/WebM riêng: loop toàn bộ clip; thiếu/lỗi dùng poster, Play dùng YouTube. Giải thích cách tự chọn đoạn/thời lượng khi chuẩn bị file. Không thêm upload/cắt video hoặc đổi form/API/auth.
- Chỉ sửa local theo yêu cầu, chưa commit/push/PR/deploy. Build đạt; không chạy lại suite auth/CRUD vì chỉ đổi nội dung hướng dẫn.

## 2026-11-07 — Làm rõ link Âm nhạc và clip Video

- Thêm trường YouTube / MV tùy chọn (`youtubeUrl`) cho nút View More, độc lập với link nghe Stream và link Shop. Giữ giá trị qua tạo/sửa/lưu/xóa trường/reload.
- Nhãn/hướng dẫn giải thích nền tảng nghe, link Stream, MV và clip giới thiệu MP4/WebM; clip giới thiệu có thể để trống để dùng YouTube ở VIDEO. Không nhận URL trang YouTube làm link file teaser.
- Kiểm tra video YouTube cụ thể và clip trực tiếp trước khi lưu. Giữ thiết kế Admin, upload và kiểm tra quyền hiện tại.
- 32/32 tests + build đạt. Browser QA Admin → Express → PostgreSQL local → public xác nhận link độc lập và validation; Auth QA là giả lập local, không gọi là đăng nhập Supabase end-to-end.
- Backend mới phải được release trước Admin vì whitelist cũ không nhận `youtubeUrl`. Bản sửa được chuẩn bị cho PR theo yêu cầu commit/push ngày 07/11; chưa merge/deploy Production, dữ liệu Production không bị sửa.
- Fetch ngày 07/11 xác nhận PR #5 đã vào main `1eae021`; yêu cầu merge PR #5 ở mục cũ đã hoàn tất.

## 2026-11-06 — Giữ form khi mất kết nối và tối ưu ảnh tải lên

- Sửa việc kiểm tra phiên trên focus/định kỳ: timeout, lỗi mạng và 5xx giữ form của phiên đã xác minh; 401/403, không có phiên hoặc đăng xuất vẫn đóng quyền. Gộp kiểm tra đồng thời và bỏ kết quả cũ sau đăng xuất. Backend vẫn xác minh từng thao tác.
- Tự tạo bản ảnh dùng cho website: cạnh dài tối đa 1920 px, giữ tỷ lệ, WebP chất lượng 0.85, tối đa 512 KiB; giảm kích thước thêm nếu cần. File nguồn PNG/JPEG/WebP tối đa 5 MiB được giữ nguyên trên máy. Không sửa ảnh bằng thao tác thủ công hoặc đổi quyền Storage.
- Upload chờ tối đa 60 giây, thông báo riêng khi timeout hoặc máy chủ từ chối dung lượng.
- Ảnh người dùng 3508×4960, 2,474,654 byte tái hiện timeout khi truyền lên Production. Thử request không xác thực cho thấy file lớn nghẽn trước khi đến ứng dụng; chưa xác định thành phần mạng gây nghẽn. Không kết luận lỗi bucket hoặc tài khoản.
- Bản tối ưu 1358×1920, 123,956 byte đã upload qua Admin local → backend → Supabase thật; preview đọc được, chưa lưu/xuất bản CMS thử.
- Build và 30/30 tests PASS, gồm lỗi mạng/timeout/503 không mất phiên đã xác minh, khởi tạo offline không cấp quyền, 401/403 đóng quyền và kết quả async cũ không khôi phục phiên đã đăng xuất.
- Đã triển khai runtime commit `2b23ebc` lên Admin Production (`dpl_78kdtit93cPNgctjFzDjsERFaf4c`). Domain `admin.leeanhhuy.com` phục vụ bundle mới; browser dùng phiên Supabase thật upload đúng ảnh gốc, API trả **201** lúc 2026-11-06 13:38:51 UTC và preview 1358×1920 hiển thị thành công, form vẫn mở/đăng nhập. Ảnh chưa có tham chiếu Published trả **404** công khai. CMS vẫn 0 bản ghi; không lưu hoặc xuất bản bài thử.
- PR [#5](https://github.com/thinhtranphamquang/Landing-page-LAH-admin/pull/5) cần merge vào **main** để các lần triển khai Git sau giữ bản sửa. FE và BE không đổi.

## 2026-11-06 — Sửa cấu hình Vercel production

- Thêm SPA rewrite cho `/admin/login` và các deep link quản trị.
- Cấu hình API `/api`, Supabase URL/publishable key và Public Site URL trên Production.
- Giữ nguyên thiết kế và quyền admin từ app_metadata; không tạo lại tài khoản.
- Build + 24/24 tests đạt; người dùng xác nhận đăng nhập domain thật thành công.
- Project `landing-page-lah-admin` dùng Production Branch **main** (khác FE/BE dùng release).
- `.vercelignore` loại env và artifacts riêng khỏi upload CLI.

Ghi nhận theo ngày Asia/Bangkok (UTC+7). Giữ thiết kế người dùng đã duyệt; chưa triển khai production.

## 2026-11-06 — Đồng bộ tài liệu và công việc local lên GitHub

- Cập nhật hướng dẫn newsletter theo backend Resend mới: Pending chờ xác nhận, Active đã xác nhận, Unsubscribed đã hủy.
- Danh sách vẫn chỉ đọc, có tìm kiếm/lọc/tải lại. Không thêm nút gửi campaign hoặc sửa trạng thái liên hệ thủ công.
- Thêm changelog và liên kết nhật ký chung. Lượt này chỉ sửa tài liệu, không đổi source/UI Admin.

## 2026-11-06 — Baseline được đưa lên GitHub cùng đợt

- `73e8cc0`: giao diện tiếng Việt đã duyệt, navigation/forms/responsive; Supabase Auth, kiểm tra quyền backend và Store CRUD thật. Bỏ demo login và lưu local giả khi API ghi thất bại.
- `0cc2b95`: CMS Bài viết/Âm nhạc/Video Nháp/Xuất bản, tải ảnh private, danh sách newsletter từ server; Store giá VND và DIGITAL/PHYSICAL.
- Giữ Home/Gallery/Profile và các module chưa có endpoint trong phạm vi dữ liệu hiện hành, không gọi đó là đồng bộ server hoàn chỉnh.

## Kiểm chứng và giới hạn

- Baseline ngày 06/11: **build + 24/24 tests PASS**; browser kiểm chứng đăng nhập, CMS/upload/publish và newsletter reload.
- Không chạy lại test ứng dụng trong lượt chỉ sửa tài liệu này. Backend mới có 53/53 kiểm thử, gồm contract Admin/newsletter và quyền dữ liệu.
- Bundle Admin còn advisory kích thước khoảng 513 kB; chưa staging/UAT hoặc campaign/payment/PDF fulfillment.

Chi tiết: [hướng dẫn quản trị](docs/HUONG_DAN_QUAN_TRI.md) và [nhật ký liên repo](https://github.com/thinhtranphamquang/Landing-page-LAH-be/blob/codex/backend-baseline-auth/docs/LAH_CHANGES_2026-11-06.md).
