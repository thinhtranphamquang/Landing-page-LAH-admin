import { getYouTubeId, isDirectVideoUrl } from "./contentMedia.js";

export function normalizeSearch(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function filterItems(items, query, status = "all", category = "all") {
  const term = normalizeSearch(query);
  return items.filter(
    (item) =>
      (status === "all" || item.status === status) &&
      (category === "all" || item.category === category) &&
      (!term ||
        Object.values(item).some((value) =>
          normalizeSearch(value).includes(term),
        )),
  );
}

export function safeLink(value, base) {
  if (!value || typeof value !== "string") return null;
  try {
    const url = new URL(value, base);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function validateDraft(fields, draft, pageKey) {
  const errors = {};
  for (const field of fields) {
    const value = Array.isArray(draft[field.key])
      ? draft[field.key].join("\n")
      : String(draft[field.key] ?? "");
    if (field.required && !value.trim())
      errors[field.key] = "Vui lòng điền thông tin này.";
    else if (
      value &&
      field.type === "email" &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    )
      errors[field.key] = "Nhập địa chỉ email hợp lệ.";
    else if (value && field.type === "url" && !safeLink(value))
      errors[field.key] =
        "Nhập đường dẫn đầy đủ, bắt đầu bằng https:// hoặc http://.";
    else if (
      field.type === "number" &&
      value &&
      (!Number.isSafeInteger(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > 99999999)
    )
      errors[field.key] = "Nhập giá nguyên từ 0 đến 99.999.999 VND.";
    else if (field.type === "select" && !field.options.includes(value))
      errors[field.key] = "Vui lòng chọn một mục trong danh sách.";
    else if (
      ["imageUrl", "href", "shopUrl", "teaserUrl"].includes(field.key) &&
      value &&
      !safeLink(value, "https://example.invalid")
    )
      errors[field.key] = "Đường dẫn ảnh hoặc trang không hợp lệ.";
  }
  if (["news", "music", "video"].includes(pageKey) && draft.status === "Published") {
    if (pageKey === "news" && !draft.url?.trim() && !draft.summary?.trim()) errors.summary = "Nhập tóm tắt hoặc đường dẫn bài viết trước khi xuất bản.";
    if (pageKey === "music") {
      if (!draft.imageUrl?.trim()) errors.imageUrl = "Thêm ảnh bìa trước khi xuất bản.";
      if (!draft.streamUrl?.trim()) errors.streamUrl = "Thêm đường dẫn nghe nhạc trước khi xuất bản.";
    }
  }
  const youtubeField = pageKey === "music" ? "youtubeUrl" : pageKey === "video" ? "videoUrl" : null;
  if (youtubeField && draft[youtubeField] && !getYouTubeId(draft[youtubeField]))
    errors[youtubeField] = "Nhập liên kết YouTube của một video cụ thể.";
  if (pageKey === "video" && draft.teaserUrl && !isDirectVideoUrl(draft.teaserUrl))
    errors.teaserUrl = "Dùng link file .mp4 hoặc .webm. Link YouTube nhập ở Đường dẫn video; có thể để trống clip giới thiệu.";
  return errors;
}

export function mutationMessage(result, action = "save") {
  const status = result.error?.response?.status;
  // The server explains why a sold product cannot be deleted (retire it as Hết hàng instead).
  if (result.error?.response?.data?.code === "PRODUCT_HAS_ORDERS" && typeof result.error.response.data.message === "string")
    return result.error.response.data.message;
  if (status === 409)
    return "Sản phẩm này đã tồn tại. Hãy đổi tên hoặc loại sản phẩm rồi thử lại.";
  if (status === 401)
    return "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403)
    return "Tài khoản hiện tại không có quyền thực hiện thao tác này.";
  if (status === 404)
    return "Không tìm thấy nội dung trên hệ thống. Đóng biểu mẫu và tải lại danh sách.";
  if (status === 400 || status === 422)
    return "Thông tin chưa được hệ thống chấp nhận. Kiểm tra các trường và thử lại.";
  return action === "delete"
    ? "Chưa thể xác nhận việc xóa. Hãy tải lại danh sách trước khi thử lại."
    : "Chưa thể xác nhận đã lưu. Nội dung nhập vẫn được giữ; hãy kiểm tra kết nối và thử lại.";
}

const VN_TIME_PARTS = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

// Ngày giờ theo giờ Việt Nam, ngày trước giờ: "04/12/2026 13:32".
// short: bỏ năm khi cùng năm với `now` ("04/12 13:32"); seconds: thêm giây.
export function formatDateTime(value, { short = false, seconds = false, now = new Date() } = {}) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const parts = (d) => Object.fromEntries(VN_TIME_PARTS.formatToParts(d).map((p) => [p.type, p.value]));
  const p = parts(date);
  const sameYear = p.year === parts(now).year;
  const day = short && sameYear ? `${p.day}/${p.month}` : `${p.day}/${p.month}/${p.year}`;
  return `${day} ${p.hour}:${p.minute}${seconds ? `:${p.second}` : ""}`;
}
