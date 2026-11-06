import apiClient from "../utils/apiClient";

export async function uploadImage(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || !file.size || file.size > 5 * 1024 * 1024) {
    throw new Error("Chọn ảnh PNG, JPEG hoặc WebP, dung lượng tối đa 5 MB.");
  }
  try {
    const { data } = await apiClient.post("/admin/media", file, { headers: { "Content-Type": file.type }, timeout: 25000 });
    return data.imageUrl;
  } catch {
    throw new Error("Chưa tải được ảnh. Kiểm tra kết nối hoặc cấu hình kho ảnh, rồi thử lại. Nội dung chưa được lưu.");
  }
}
export async function loadPrivateImage(value) {
  const { data } = await apiClient.get(value.replace("/api/media/", "/admin/media/"), { responseType: "blob" });
  return URL.createObjectURL(data);
}
