import apiClient from "../utils/apiClient";
import { prepareImage } from "./imagePreparation.js";

export async function uploadImage(file) {
  const image = await prepareImage(file);
  try {
    const { data } = await apiClient.post("/admin/media", image, { headers: { "Content-Type": image.type }, timeout: 60000 });
    return data.imageUrl;
  } catch (error) {
    if (["ECONNABORTED", "ETIMEDOUT"].includes(error.code)) {
      throw new Error("Tải ảnh mất quá lâu. Nội dung đang nhập vẫn được giữ lại; kiểm tra kết nối rồi thử lại.");
    }
    if (error.response?.status === 413) throw new Error("Ảnh vượt giới hạn tải lên của máy chủ. Hãy chọn ảnh nhỏ hơn.");
    throw new Error("Chưa tải được ảnh. Kiểm tra kết nối hoặc cấu hình kho ảnh, rồi thử lại. Nội dung chưa được lưu.");
  }
}
export async function loadPrivateImage(value) {
  const { data } = await apiClient.get(value.replace("/api/media/", "/admin/media/"), { responseType: "blob" });
  return URL.createObjectURL(data);
}
