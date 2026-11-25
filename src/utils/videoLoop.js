export const MAX_SOURCE_BYTES = 500 * 1024 * 1024;
export const MAX_TEASER_BYTES = 15 * 1024 * 1024;
export const MIN_TEASER_SECONDS = 10;
export const MAX_TEASER_SECONDS = 20.5;
export function formatVideoTime(value) {
  if (!Number.isFinite(value)) return "";
  const rounded = Math.round(value * 100) / 100;
  return `${Math.floor(rounded / 60)}:${(rounded % 60).toFixed(2).padStart(5, "0")}`;
}
export function validateVideoFile(file) {
  const type = String(file?.type || "");
  const isVideo = type ? type.startsWith("video/") : /\.(mp4|mov|webm|m4v)$/i.test(String(file?.name || ""));
  if (!file || !isVideo) throw new Error("Chọn file video (MP4, MOV hoặc WebM).");
  if (!file.size) throw new Error("File video trống. Hãy chọn file khác.");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Video gốc tối đa 500 MB. Hãy chọn file nhỏ hơn.");
}
export function validateTeaserDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < MIN_TEASER_SECONDS || seconds > MAX_TEASER_SECONDS) throw new Error("Video teaser cần dài 10–20 giây. Hãy cắt lại rồi thử lại.");
}
// True when the top-level `moov` box comes before `mdat` (progressive/faststart MP4).
export function isFastStartMp4(bytes) {
  if (!bytes || bytes.length < 8) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  while (offset + 8 <= bytes.length) {
    let size = view.getUint32(offset);
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    if (size === 1) {
      if (offset + 16 > bytes.length) return false;
      size = Number(view.getBigUint64(offset + 8));
      if (size < 16) return false;
    } else if (size < 8) {
      return false;
    }
    if (type === "moov") return true;
    if (type === "mdat") return false;
    offset += size;
  }
  return false;
}
