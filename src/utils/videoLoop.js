export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export function parseVideoTime(value) {
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : NaN;
  if (!String(value ?? "").trim()) return null;
  const parts = String(value).trim().split(":");
  if (parts.length > 3 || parts.some(p => !/^\d+(\.\d{1,3})?$/.test(p))) return NaN;
  if (parts.slice(1).some(p => Number(p) >= 60)) return NaN;
  return parts.reduce((seconds, part) => seconds * 60 + Number(part), 0);
}
export function formatVideoTime(value) {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 100) / 100;
  return `${Math.floor(rounded / 60)}:${(rounded % 60).toFixed(2).padStart(5, "0")}`;
}
export function videoLoopError(startValue, endValue, duration = 1800) {
  const start = parseVideoTime(startValue), end = parseVideoTime(endValue);
  if (start === null && end === null) return "";
  if (!Number.isFinite(start) || !Number.isFinite(end)) return "Nhập đủ hai mốc theo phút:giây, ví dụ 01:20.50.";
  if (end > duration + 0.01) return "Mốc kết thúc vượt quá thời lượng video.";
  if (end - start < 1 || end - start > 60) return "Đoạn lặp phải dài từ 1 đến 60 giây, kết thúc sau bắt đầu.";
  return "";
}
export function validateVideoFile(file) {
  if (!file || !["video/mp4", "video/webm"].includes(file.type) || !/\.(mp4|webm)$/i.test(file.name)) throw new Error("Chọn video MP4 hoặc WebM.");
  if (!file.size || file.size > MAX_VIDEO_BYTES) throw new Error("Video tối đa 50 MB. Hãy xuất bản 720p/1080p nhỏ hơn rồi thử lại.");
}
