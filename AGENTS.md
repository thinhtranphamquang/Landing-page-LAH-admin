# LAH Admin — hướng dẫn cho phiên làm việc mới

## Đọc trước khi sửa

1. `PROJECT_CONTEXT.md`, `docs/PROJECT_HANDOFF.md`.
2. `README.md`, `docs/DEVELOPMENT_NOTES.md`, `package.json`, `docs/ADMIN_DESIGN_SYSTEM.md`, `docs/HUONG_DAN_QUAN_TRI.md`.
3. `docs/NEW_DEVICE_SETUP.md` nếu đổi máy; source service/form liên quan.

Repo này phụ trách console quản trị riêng. Public UI ở `Landing-page-LAH-fe`, API/DB ở `Landing-page-LAH-be`; nếu sửa chéo, đọc AGENTS tương ứng. Context Admin đã đầy đủ trong repo này; đọc design system FE khi task thực sự cần đồng bộ Public UI, không coi sibling repo là điều kiện để hiểu Admin.

## Quy tắc

- React/Vite, CSS thủ công, giao diện tiếng Việt. Thiết kế hiện hành theo spec redesign người dùng duyệt 09/12/2026 (hướng A, phong cách gần anthropic.com): `docs/superpowers/specs/2026-12-08-admin-redesign-design.md`, triển khai theo plan `docs/superpowers/plans/2026-12-08-admin-redesign.md`. Chỉ đổi giao diện theo spec/plan đã duyệt; không tự thêm hướng mới hoặc UI framework. Chỉ lấy phong cách, không dùng font riêng, logo hay tài sản của Anthropic.
- Giữ auth Supabase thật + `/api/auth/me`; chỉ backend app_metadata admin cấp quyền. Không demo credential/localStorage flag/user_metadata/email allowlist.
- API/service trong `src/services/`. News/Music/Video/Store lưu server; Newsletter chỉ đọc; Home/Gallery/Profile còn local draft. Tour có mapping nhưng backend chưa mount. Không sample fallback hoặc giả lưu thành công khi server lỗi.
- Form giữ input khi lỗi, xác nhận bỏ draft, busy guard, keyboard/focus, loading/error/empty/retry. Recheck mạng/5xx giữ editor đã xác minh; 401/403/sign-out vẫn đóng quyền. Backend guard mọi write.
- Video upload dùng private Storage ticket, progress/cancel/retry và preview lặp toàn clip cắt sẵn; không log/lưu capability hoặc signed URL. Upload không tự save/publish. Không đổi YouTube thành nguồn background hay tự đưa clip QA lên cloud.
- Vite chỉ nhận API/Public URL, Supabase URL/publishable key; không DB/service-role/Resend/signing secret. Không ghi đè env đã có. Không tạo lại admin hoặc nới role để chữa deployment.
- Kiểm tra Git status/HEAD/diff trước; fetch khi đối chiếu remote. Không reset/clean/stash công việc người dùng. Nhánh mới `claude/` (nhánh cũ trước 23/11 dùng `codex/`); stage explicit file đúng scope. Main là Production Branch; không tự merge/deploy từ checklist.
- Commit theo Conventional Commits: `<type>(<scope>): <mô tả>`, type là `feat`/`fix`/`docs`/`style`/`refactor`/`test`/`chore` (scope tuỳ chọn), dòng đầu ≤ 72 ký tự, thể mệnh lệnh, kết thúc bằng dòng `Co-Authored-By` khi agent tạo commit. **Mọi nội dung đưa lên GitHub viết bằng tiếng Anh**: commit message (tiêu đề và thân), tên nhánh, tiêu đề và mô tả PR, comment review. Tài liệu trong repo (AGENTS, handoff, CHANGELOG, specs) vẫn viết tiếng Việt.

## Kiểm chứng và bàn giao

- Code: `npm test`, `npm run build`; contract/auth/write thay đổi cần backend integration local và browser flow phù hợp. Video fixture không chứng minh Supabase Production upload.
- Docs-only: kiểm tra link/path, diff, scripts và secret; không cần chạy lại app suites.
- Hướng dẫn máy mới phân biệt DB local và Storage thật; không thử upload/email/CMS Production khi chỉ setup local. Không dùng PID lịch sử để dừng QA.
- Cập nhật docs đã track với ngày/source/test/giới hạn. `docs/PROJECT_HANDOFF.md` và `docs/NEW_DEVICE_SETUP.md` có bản đồng nhất trong ba repo; cập nhật cùng đợt khi thông tin chung đổi. Handoff là snapshot hiện trạng: sửa/ghi đè dòng liên quan, không thêm mục "Cập nhật ngày" lên đầu; chi tiết theo đợt vào `CHANGELOG.md`. Không lưu credentials hoặc dữ liệu người dùng vào bàn giao.
