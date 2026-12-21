# Spec: thiết kế lại giao diện Admin LAH

Ngày: 08/12/2026 · Trạng thái: **đã duyệt 09/12/2026 — hướng A "gần Anthropic"** (mockup Đơn hàng `output/redesign-mockup/orders.html?theme=a`) · Repo: `Landing-page-LAH-admin`

Spec này thay thế quy tắc "giữ thiết kế duyệt 06/11" trong `AGENTS.md` và `docs/ADMIN_DESIGN_SYSTEM.md` **chỉ sau khi người dùng duyệt**. Khi duyệt xong, cập nhật hai file đó cùng đợt triển khai đầu tiên.

## 1. Bối cảnh và mục tiêu

**Người dùng:** người quản lý nội dung/cửa hàng của nghệ sĩ Lee Anh Huy, không chuyên kỹ thuật, làm việc chủ yếu trên laptop, thỉnh thoảng trên điện thoại.

**Việc chính của Admin (theo tần suất):**
1. Kiểm tra đơn hàng mới, xử lý đơn "Cần kiểm tra", gửi lại / đổi email giao hàng.
2. Đăng/sửa bài viết, nhạc, video; bật/tắt Published.
3. Quản lý sản phẩm cửa hàng.
4. Xem người đăng ký newsletter.

**Mục tiêu:** một giao diện yên tĩnh, dễ đọc, ít chi tiết; mở trang là thấy việc cần làm; mọi chữ có lề, mọi con số thẳng hàng.

**Không thuộc phạm vi:** đổi API/contract, auth, logic lưu/upload, enum trạng thái, Public FE. Không thêm UI framework hay dependency npm.

## 2. Vấn đề hiện tại (đã kiểm chứng trong code)

| # | Vấn đề người dùng thấy | Nguyên nhân gốc |
| --- | --- | --- |
| P1 | Ký tự "lệch dòng": số và mã đơn nhấp nhô (`LAH33DSYXVULG`, `200.000 đ`, ngày giờ) | Raleway mặc định dùng **số kiểu old-style** (số 3, 4, 5, 7, 9 thụt xuống dưới baseline). Chỉ 2 chỗ trong CSS có `tabular-nums`. |
| P2 | Font xấu, dấu tiếng Việt chen chúc, chữ quá nhỏ | Raleway là font trưng bày (display), dấu tiếng Việt chồng chật ở cỡ nhỏ; `workspace.css` dùng **~25 cỡ chữ khác nhau**, 100+ chỗ dùng 8–11px (nhãn, mô tả, footer, avatar 9px). |
| P3 | Chữ dính sát lề trái ở chi tiết đơn và "Giao dịch chưa khớp đơn" | `.panel` không có padding; `.order-detail`, `.order-lines` và các `<p>`/notice trong panel **không có padding ngang** (CSS đơn hàng chỉ đặt grid/gap). Nội dung chỉ có lề khi nằm trong `.collection-heading`/`.collection-toolbar`. |
| P4 | Nhiều chi tiết dư | Breadcrumb lặp lại H1; subtitle "Không gian quản lý" cạnh logo; nhãn nhóm VIẾT HOA giãn chữ; chấm tròn ở mục đang chọn; card "Mới bắt đầu?" trùng mục "Cài đặt & hướng dẫn"; avatar chữ "LAH" không bấm được; footer khẩu hiệu; badge có chấm + dòng phương thức thanh toán phụ; 3 mục nav (Lịch diễn, Thư viện ảnh, Hồ sơ nghệ sĩ) đang ẩn trên website public. |
| P5 | Chi tiết đơn khó dùng | Chi tiết hiện **bên dưới** danh sách → phải cuộn, không thấy đơn nào đang mở; 6 ô "fact" ngang hàng; email/giao dịch nối bằng dấu `·`; form đổi email luôn mở, input kéo full 1400px. |
| P6 | Code CSS khó bảo trì | `workspace.css` 2361 dòng, 335 selector; `global.css` 1540 dòng không còn import; nhiều màu hex lẻ (`#e1e7d8`, `#9eb183`…) ngoài token. |

## 3. Hướng thiết kế: "Bàn làm việc yên tĩnh", phong cách gần anthropic.com (hướng A)

Người dùng chọn hướng A ngày 09/12/2026: lấy cảm hứng từ phong cách anthropic.com — nền kem ấm, chữ gần đen ấm, tiêu đề serif nét mảnh, nút tối bo tròn kiểu viên thuốc, khoảng trắng rộng, chuyển động êm. **Chỉ lấy phong cách, không sao chép tài sản:** không dùng font `anthropicSans`/`anthropicSerif` (font riêng có bản quyền), logo, ảnh, video hay minh hoạ của Anthropic; thay bằng font mở tương đương. Logo `lah.` vẫn là nhận diện duy nhất của LAH trên giao diện.

Admin là công cụ, không phải trang giới thiệu: không dùng hiệu ứng hiện ra khi cuộn, video nền hay tiêu đề serif cỡ lớn trong nội dung. Chuyển động chỉ phản hồi thao tác (mục 6.1). Màu nhấn hạn chế: mục nav đang chọn dùng nền be + vạch xanh LAH mảnh; bộ đếm "cần xử lý" dùng màu cam đất.

Nguyên tắc:
1. **Một trang, một việc chính.** Mỗi màn hình có đúng một nút chính (nền mực `--ink`, bo tròn).
2. **Con số là công dân hạng nhất.** Mọi số tiền, mã, ngày giờ dùng số lining + tabular, căn phải nếu là tiền.
3. **Lề là bắt buộc, không phải tuỳ chọn.** Mọi nội dung nằm trong vùng có padding do component cha cấp, không phụ thuộc class con.
4. **Bớt trước khi thêm.** Thông tin phụ (SĐT, phương thức thanh toán, mã giao dịch) chuyển vào trang chi tiết.
5. **Trạng thái bằng chữ, màu chỉ hỗ trợ.** Badge nền nhạt + chữ, không chấm, không icon thừa.

## 4. Design tokens

### 4.1 Màu

| Token | Hex | Dùng cho |
| --- | --- | --- |
| `--ink` | `#141413` | Chữ chính, icon, nút chính, focus ring |
| `--ink-2` | `#5E5D59` | Chữ phụ, mô tả (tương phản ≥ 5:1 trên trắng) |
| `--line` | `#E8E6DC` | Viền bảng, viền panel, divider |
| `--canvas` | `#FAF9F5` | Nền app, sidebar |
| `--sand` | `#F0EEE6` | Hover nav/hàng, nav đang chọn, badge trung tính |
| `--surface` | `#FFFFFF` | Panel, bảng, form |
| `--brand` | `#648743` | Vạch nav đang chọn, dấu chấm logo (xanh LAH) |
| `--clay` | `#D97757` | Bộ đếm "cần xử lý" trên nav |
| `--ok` / `--ok-bg` | `#3D6B47` / `#EAF1E6` | Đã thanh toán, Đã giao, Published |
| `--warn` / `--warn-bg` | `#8A5300` / `#F8ECD9` | Cần kiểm tra, Draft, Bị trả về |
| `--danger` / `--danger-bg` | `#A52929` / `#FCEBEA` | Lỗi, Huỷ, xoá |

Hàng đang chọn trong bảng: nền `#F5F3EC` + vạch trái 3px `--ink`. Form cần xử lý: nền `#FBF6EE`, viền `#ECDCC4`.

Mọi màu khác trong CSS phải quy về token này (xoá các hex lẻ).

### 4.2 Chữ

- **Font giao diện: Be Vietnam Pro** (Google Fonts, 400/500/600). Lý do: được thiết kế cho tiếng Việt (dấu đặt gọn, không chồng ở cỡ 13px), có số lining + `tnum`, độ rộng vừa cho bảng dày. Vẫn giữ chất hình học gần Raleway nên không lạc thương hiệu. Raleway chỉ còn cho logo chữ `lah.` (hiện là text trong `Brand`), tải riêng weight 800 với tham số `text=lah.` của Google Fonts để chỉ tải vài ký tự.
- **Font tiêu đề: Source Serif 4** (Google Fonts, 400/500, hỗ trợ tiếng Việt), chỉ cho H1 trang (400) và tiêu đề panel/section (500). Thay cho serif riêng của Anthropic.
- **Font mã: IBM Plex Mono** (400/500), **chỉ** cho mã đơn, nội dung chuyển khoản, mã giao dịch. Lý do chức năng: người quản lý đối chiếu sao kê, cần phân biệt `0/O`, `1/I/l` trong mã như `LAHX02QW5QZJJ`. Không dùng mono cho nhãn hay số liệu khác.
- Toàn app: `font-variant-numeric: lining-nums tabular-nums;` trên `body`.

Thang chữ (5 cỡ, không có cỡ nào khác):

| Token | Cỡ / line-height / weight | Dùng cho |
| --- | --- | --- |
| `--t-sm` | 13 / 20 / 400–500 | Hint dưới input, chữ phụ trong bảng, badge |
| `--t-base` | 15 / 24 / 400 | Nội dung, ô bảng, input, nút, nav |
| `--t-md` | 19 / 26 / 500 serif | Tiêu đề panel/section (h2, h3 của section) |
| `--t-lg` | 20 / 28 / 600 | Mã đơn trong chi tiết (mono), tiêu đề dialog |
| `--t-xl` | 32 / 40 / 400 serif | H1 trang (trên topbar) |

Quy tắc: không chữ nào < 13px; không VIẾT HOA giãn chữ (nhãn nhóm nav dùng chữ thường 13/500 màu `--ink-2`); không letter-spacing âm trên chữ có dấu; độ dài dòng mô tả ≤ 72 ký tự.

### 4.3 Khoảng cách, bo góc, đổ bóng

- Thang 4px: `4 8 12 16 24 32 48`. Chỉ dùng giá trị trong thang.
- Padding chuẩn: panel `24px` (mobile `16px`), ô bảng `12px 16px`, nút `10px 16px` (cao ≥ 40px, vùng bấm ≥ 44px), input cao 40px.
- Bo góc theo cấp: panel `16px`, input `10px`, nút/nút icon/badge/toast `999px` (viên thuốc). Không bo cho bảng bên trong panel.
- Không đổ bóng cho panel (chỉ viền 1px). Đổ bóng duy nhất cho dialog, toast và menu nổi.

## 5. Bố cục khung (shell)

```
┌───────────────┬───────────────────────────────────────────────┐
│ lah.          │  Đơn hàng                        [Xem website]│ ← topbar 80px, không viền: chỉ H1 serif
│               │                                    [tài khoản▾]│
│ Tổng quan     ├───────────────────────────────────────────────┤
│               │                                               │
│ Nội dung      │   nội dung trang (max-width 1200, căn trái,   │
│  Bài viết     │   padding 32px; mobile 16px)                  │
│  Âm nhạc      │                                               │
│  Video        │                                               │
│               │                                               │
│ Cửa hàng      │                                               │
│  Sản phẩm     │                                               │
│  Đơn hàng  ②  │ ← nền be + vạch xanh = đang chọn; số cam = cần xử lý │
│               │                                               │
│ Quản trị      │                                               │
│  Người đăng ký│                                               │
│  Hướng dẫn    │                                               │
│               │                                               │
└───────────────┴───────────────────────────────────────────────┘
  sidebar 232px
```

- **Sidebar:** logo (không subtitle), 4 nhóm nhãn chữ thường, sidebar cùng nền `--canvas`, không viền; mục đang chọn = nền `--sand` + vạch trái 3px `--brand` + chữ đậm 600 (bỏ chấm tròn). Bỏ card "Mới bắt đầu?" và nút Đăng xuất ở đáy (chuyển vào menu tài khoản). Badge số (nền `--clay`, chữ trắng) cho đơn "Cần kiểm tra" cạnh "Đơn hàng" khi > 0 (dùng API list hiện có, lọc `NEEDS_REVIEW`; nếu lỗi tải thì không hiện số, không hiện 0).
- **Mục nav ẩn:** Trang chủ, Lịch diễn, Thư viện ảnh, Hồ sơ nghệ sĩ là local draft / chưa hiển thị trên website public → **bỏ khỏi nav** (route vẫn giữ để không vỡ link). *Đã duyệt — xem mục 10.*
- **Topbar:** H1 trang nằm ở topbar (bỏ breadcrumb và khối PageHeader lớn), bên phải là "Xem website" và nút tài khoản (email + Đăng xuất trong menu). Trang chi tiết có nút quay lại ở trước H1.
- Mục "Cài đặt & hướng dẫn" đổi tên thành **"Hướng dẫn"** (vừa một dòng trong sidebar); thông tin tài khoản và Đăng xuất nằm trong menu tài khoản.
- **Bỏ footer** "LAH · Không gian quản lý / Nội dung tốt bắt đầu từ những điều nhỏ".
- **Mobile (< 900px):** sidebar thành dialog menu như hiện tại; topbar giữ nút menu + H1.

## 6. Component

| Component | Quy định |
| --- | --- |
| `Panel` | Padding 24px mặc định do chính `.panel` cấp. Biến thể `.panel--flush` (padding 0) chỉ dùng khi con trực tiếp là bảng; khi đó tiêu đề panel tự có padding. Tiêu đề panel: h2 `--t-md` + mô tả 1 dòng `--t-sm`, hành động phụ bên phải. |
| `Button` | 3 loại: `primary` (nền `--ink`, chữ `--canvas`, hover `#30302E`, bo `999px`), `secondary` (viền `--line`, nền trắng), `danger` (chữ đỏ, viền đỏ nhạt). Không dùng nút ghost/disabled nhạt làm nút chính. Nhãn là động từ cụ thể ("Gửi lại email", "Lưu bài viết"). |
| `Badge` | Nền tint + chữ màu tương ứng, `--t-sm`/500, không chấm. Map: Đã giao/Đã thanh toán/Published → ok; Cần kiểm tra/Chờ thanh toán/Draft → warn; Huỷ/Hết hạn/Lỗi → neutral hoặc danger. |
| `DataTable` | Header `--t-sm`/500 màu `--ink-2`, nền trắng, viền dưới. Hàng cao ≥ 56px, toàn hàng bấm được (con trỏ + hover nền `#FBFAF6`), hàng đang chọn nền `#F5F3EC` + viền trái 3px `--ink`. Cột tiền căn phải. Mỗi ô tối đa 2 dòng; chữ dài cắt bằng ellipsis + `title`. Mobile < 680px: mỗi hàng thành card 2 dòng. |
| `Field` | Nhãn trên (15/500), input 40px, hint dưới (13), lỗi dưới (13, đỏ, có icon). Chiều rộng form tối đa 640px; không input dài toàn màn hình. |
| `DescriptionList` | Cặp nhãn–giá trị dạng lưới 2 cột (nhãn `--ink-2` 13px, giá trị 15px), thay cho 6 ô fact bo viền. |
| `Disclosure` | Dùng `<details>` cho thao tác hiếm (đổi email, xử lý thủ công) để không chiếm chỗ khi không cần. |
| `Toast`, `Modal`, `EmptyState` | Giữ hành vi hiện có (focus loop, Escape, trả focus); chỉ đổi style theo token. Toast: viên thuốc nền `--ink`, giữa cạnh dưới màn hình. Empty state: 1 câu nói điều gì xảy ra + 1 hành động. |

### 6.1 Chuyển động

Chỉ phản hồi thao tác, không có hiệu ứng khi tải trang hay khi cuộn. Tất cả tắt khi `prefers-reduced-motion: reduce`.

| Khi nào | Hiệu ứng |
| --- | --- |
| Mở chi tiết đơn / đổi đơn | Nội dung panel mờ dần vào + trượt 10px từ phải, 280ms `cubic-bezier(.2,.7,.2,1)` |
| Rê chuột nút, hàng bảng, mục nav | Đổi nền/viền/màu 180ms ease |
| Nhấn nút | Thu nhỏ `scale(.97)` 120ms |
| Lưu/gửi thành công | Toast trượt lên 12px + mờ vào 320ms, tự tắt sau ~2.6s |
| Mở `<details>`, menu tài khoản | Nội dung mờ vào + trượt 4px, 180–240ms |
| Bấm tải lại | Icon xoay 1 vòng 700ms |

Ngày giờ: hiển thị `04/12/2026 13:32` (ngày trước, bỏ giây) trong bảng; trang chi tiết có thể thêm giây. Tiền: `200.000 ₫` → giữ `đ` như hiện tại nhưng không gạch chân và luôn tabular.

## 7. Màn hình

### 7.1 Đơn hàng (ưu tiên số 1)

```
Đơn hàng                                                  [↻]
[Tìm mã đơn hoặc email…        ] [Tất cả trạng thái ▾]
┌──────────────────────────────────────┬────────────────────────┐
│ Mã đơn        Khách hàng   Tổng  Trạng thái  Tạo lúc│ LAH33DSYXVULG  Đã giao  │
│ LAH33DSYXVULG Lê Thị Xuân  200.000 Đã giao 04/12 13:32│ Lê Thị Xuân Vy          │
│ LAHMV68G1OSQ  Vỹ Phạm        2.000 Đã giao 29/11 21:05│ thinhtran…@st.ueh.edu.vn│
│ …                                    │ [Gửi lại email]        │
│                                      │ Tổng tiền   200.000 đ  │
│                                      │ Chuyển khoản LAH33…    │
│                                      │ …                       │
└──────────────────────────────────────┴────────────────────────┘
Giao dịch chưa khớp đơn  (bảng riêng, chỉ hiện khi có dữ liệu hoặc lỗi)
```

- **Master–detail:** ≥ 1280px: bảng bên trái, chi tiết đơn ở cột phải (400px, sticky, cuộn riêng). < 1280px: bấm đơn mở chi tiết dạng trang riêng trong cùng route (state), có nút "Danh sách đơn" để quay lại; giữ bộ lọc khi quay lại.
- **Bảng:** 5 cột (Mã đơn mono, Khách hàng = tên + email 1 dòng, Tổng tiền căn phải, Trạng thái = badge, Tạo lúc). Bỏ SĐT và phương thức thanh toán khỏi bảng.
- **Chi tiết đơn**, theo thứ tự:
  1. Đầu: mã đơn (mono, nút copy), badge trạng thái, tên + email + SĐT khách.
  2. Ghi chú kiểm tra (nếu có) dạng notice warn.
  3. Hành động chính theo trạng thái: `NEEDS_REVIEW` → form "Xử lý đơn" mở sẵn; đã thanh toán → nút "Gửi lại email giao hàng"; chờ/hết hạn → "Kiểm tra lại thanh toán".
  4. Thông tin: DescriptionList (Tổng tiền, Nội dung chuyển khoản, Phương thức, Tạo lúc, Hạn thanh toán, Thanh toán lúc, Giao hàng lúc).
  5. Sản phẩm: bảng nhỏ (Tên, SL, Thành tiền).
  6. Thanh toán: mỗi giao dịch một dòng 2 tầng — trên: số tiền + kết quả khớp (badge); dưới: cổng · mã giao dịch · thời gian (13px).
  7. Email giao hàng: dạng timeline dọc, mỗi lần gửi một mốc (trạng thái badge + thời gian + số lần thử), mới nhất ở trên.
  8. "Đổi email nhận hàng" trong `Disclosure` đóng sẵn (mở sẵn nếu email gần nhất bị trả về).
- **Giao dịch chưa khớp:** bảng 5 cột (Thời gian, Cổng, Mã giao dịch, Nội dung, Số tiền căn phải); ẩn cả panel khi danh sách rỗng, thay bằng 1 dòng "Không có giao dịch cần xử lý" nhỏ dưới bảng đơn.

### 7.2 Danh sách nội dung (Bài viết, Âm nhạc, Video, Sản phẩm)

- Dùng chung `DataTable`: ảnh thumbnail 40px + tiêu đề (+ 1 dòng phụ), trạng thái badge, ngày cập nhật, hành động "Sửa" (nút secondary nhỏ) và menu "…" chứa Xoá. Nút chính "Thêm bài viết/bài nhạc/video/sản phẩm" ở góc phải topbar.
- Toolbar: search + bộ lọc trạng thái trên một hàng, không trong panel riêng.
- Phân trang giữ 8 mục/trang theo design system hiện tại.

### 7.3 Trình soạn (Editor)

- Giữ dạng modal/trang như hiện tại về hành vi (giữ draft, xác nhận bỏ thay đổi, error summary). Bố cục: 1 cột form tối đa 640px; ≥ 1180px thêm cột phải 320px cho "Xuất bản" (trạng thái Draft/Published, nút Lưu) và ảnh/preview.
- Thanh hành động dính đáy (sticky) chứa "Huỷ" và nút chính "Lưu …"; hiển thị "Có thay đổi chưa lưu" khi dirty.
- Nhóm field bằng tiêu đề section (`--t-md`) thay vì khung viền lồng nhau.

### 7.4 Tổng quan

- Bỏ welcome banner lime và hướng dẫn 3 bước (đã có trong trang Hướng dẫn).
- Thay bằng: (a) panel "Cần xử lý" — đơn cần kiểm tra, giao dịch chưa khớp, email bị trả về; mỗi dòng dẫn tới đúng chỗ; khi rỗng ghi "Không có việc cần xử lý". (b) Danh sách module (Bài viết/Âm nhạc/Video/Sản phẩm) với số Published/Draft lấy từ service; lỗi tải hiển thị "Không tải được", không hiện 0.

### 7.5 Người đăng ký, Hướng dẫn & cài đặt, Đăng nhập

- Người đăng ký: `DataTable` chỉ đọc (Email, Trạng thái, Ngày đăng ký).
- Hướng dẫn & cài đặt: một cột văn bản tối đa 72 ký tự/dòng; thông tin tài khoản ở đầu.
- Đăng nhập: một khối trắng giữa màn hình trên nền canvas, logo + 2 trường + nút "Đăng nhập". Bỏ hình minh hoạ.

## 8. Giữ nguyên (ràng buộc)

- Auth Supabase thật + `/api/auth/me`, mọi service/contract trong `src/services/`, enum, ID, route `/admin/...`.
- Busy guard, giữ input khi lỗi, xác nhận xoá nêu tên, xác nhận bỏ draft, loading/error/empty/retry, không dữ liệu mẫu.
- A11y: skip link, focus thấy rõ (ring 2px `--ink` offset 2px), `aria-current`, label gắn input, error summary nhận focus, native dialog, `prefers-reduced-motion`, bảng semantic (hàng bấm được vẫn có nút/link thật trong ô đầu để dùng bàn phím).
- Video upload (TUS, progress/cancel/retry, preview loop) — chỉ đổi style.
- Không dependency npm mới; font tải qua Google Fonts `<link>` như hiện nay.

## 9. Tiêu chí hoàn thành

1. Không còn cỡ chữ nào ngoài 5 token; không chữ < 13px (kiểm bằng grep `font-size` trong CSS).
2. Mọi số/mã/ngày giờ thẳng baseline (kiểm trực quan bảng Đơn hàng + chi tiết).
3. Không còn nội dung nào chạm viền panel ở 375/768/1280/1440px.
4. Màu trong CSS chỉ đến từ token (grep hex ngoài `:root` = 0, trừ SVG logo).
5. Đơn hàng: mở chi tiết không cần cuộn ở ≥ 1280px; thao tác chính của từng trạng thái nằm trong màn hình đầu tiên của panel chi tiết.
6. `npm test` và `npm run build` đạt; QA trình duyệt local với session thật trên 4 viewport; Lighthouse a11y ≥ 95 cho Đăng nhập, Tổng quan, Đơn hàng.
7. `global.css` không dùng được xoá; `workspace.css` giảm đáng kể (mục tiêu < 1500 dòng).

## 10. Quyết định của người dùng (08/12/2026)

1. **Bỏ khỏi menu** Trang chủ, Lịch diễn, Thư viện ảnh, Hồ sơ nghệ sĩ; giữ route.
2. **Chi tiết đơn ở cột phải** cạnh bảng (≥ 1280px); nhỏ hơn thì thay thế danh sách.
3. **Font:** Be Vietnam Pro cho giao diện + IBM Plex Mono cho mã.
4. **Làm mockup HTML tĩnh** trang Đơn hàng trước khi code; mockup ở `output/redesign-mockup/orders.html` (dữ liệu giả, không commit).
5. **Phong cách: hướng A "gần Anthropic"** (09/12/2026), so với bản trung tính đã duyệt và hướng B kết hợp LAH. Mục 3, 4, 6.1 đã cập nhật theo A.
