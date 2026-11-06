# Changelog — LAH Admin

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

Chi tiết: [hướng dẫn quản trị](HUONG_DAN_QUAN_TRI.md) và [nhật ký liên repo](https://github.com/thinhtranphamquang/Landing-page-LAH-be/blob/codex/backend-baseline-auth/docs/LAH_CHANGES_2026-11-06.md).
