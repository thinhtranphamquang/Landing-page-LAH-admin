export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export function formatVideoTime(value) {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 100) / 100;
  return `${Math.floor(rounded / 60)}:${(rounded % 60).toFixed(2).padStart(5, "0")}`;
}
export function validateVideoFile(file) {
  if (!file || !["video/mp4", "video/webm"].includes(file.type) || !/\.(mp4|webm)$/i.test(file.name)) throw new Error("Chọn video MP4 hoặc WebM.");
  if (!file.size || file.size > MAX_VIDEO_BYTES) throw new Error("Video tối đa 50 MB. Hãy xuất bản 720p/1080p nhỏ hơn rồi thử lại.");
}
