export const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 512 * 1024;
const MAX_EDGE = 1920;

// Keep the original on the editor's device. Only the website copy is resized.
export async function prepareImage(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file?.type) || !file.size || file.size > MAX_SOURCE_BYTES) {
    throw new Error("Chọn ảnh PNG, JPEG hoặc WebP, dung lượng tối đa 5 MB.");
  }
  let bitmap;
  try { bitmap = await createImageBitmap(file); }
  catch { throw new Error("Không đọc được ảnh. Hãy xuất lại ảnh PNG, JPEG hoặc WebP rồi thử lại."); }
  try {
    if (file.size <= MAX_UPLOAD_BYTES && Math.max(bitmap.width, bitmap.height) <= MAX_EDGE) return file;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Trình duyệt chưa thể xử lý ảnh. Hãy thử lại bằng Chrome hoặc Edge mới nhất.");
    let scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    for (let attempt = 0; attempt < 5; attempt++) {
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.85));
      if (blob?.size && blob.size <= MAX_UPLOAD_BYTES) return blob;
      scale *= 0.8;
    }
    throw new Error("Ảnh có quá nhiều chi tiết để tải ổn định. Hãy xuất ảnh nhỏ hơn rồi thử lại.");
  } finally { bitmap.close(); }
}
