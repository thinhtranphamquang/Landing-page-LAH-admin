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
      (!Number.isFinite(Number(value)) ||
        Number(value) < 0 ||
        Number(value) > 9999999999.99)
    )
      errors[field.key] = "Nhập giá từ 0 đến 9.999.999.999,99.";
    else if (field.type === "select" && !field.options.includes(value))
      errors[field.key] = "Vui lòng chọn một mục trong danh sách.";
    else if (
      pageKey === "store" &&
      ["imageUrl", "href"].includes(field.key) &&
      value &&
      !safeLink(value, "https://example.invalid")
    )
      errors[field.key] = "Đường dẫn ảnh hoặc trang không hợp lệ.";
  }
  return errors;
}

export function mutationMessage(result, action = "save") {
  const status = result.error?.response?.status;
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
