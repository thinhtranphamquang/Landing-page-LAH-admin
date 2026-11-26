import apiClient from "../utils/apiClient";
import { validateTeaserDuration, validateVideoFile } from "../utils/videoLoop.js";
import { optimizeTeaser } from "./videoOptimizer.js";

const NOT_OPTIMIZED_MESSAGE = "Video chưa đạt chuẩn tối ưu. Hãy thử lại; nếu vẫn lỗi, xuất lại sang MP4 (H.264).";

// The backend answers 400/422 when the uploaded teaser misses the size/duration/faststart rules.
async function postVideoMedia(url, body, signal) {
  try {
    return await apiClient.post(url, body, { signal });
  } catch (error) {
    if ([400, 422].includes(error.response?.status)) throw new Error(NOT_OPTIMIZED_MESSAGE, { cause: error });
    throw error;
  }
}

export async function readVideoDuration(file, signal) {
  validateVideoFile(file);
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const video = document.createElement("video");
      const finish = (error, duration) => {
        clearTimeout(timer); signal?.removeEventListener("abort", abort);
        video.onloadedmetadata = null; video.onerror = null;
        video.removeAttribute("src"); video.load();
        error ? reject(error) : resolve(duration);
      };
      const abort = () => finish(new DOMException("Cancelled", "AbortError"));
      const timer = setTimeout(() => finish(new Error("Không đọc được thời lượng. Thử xuất video MP4 (H.264).")), 15000);
      video.preload = "metadata";
      video.onloadedmetadata = () => finish(null, video.duration);
      video.onerror = () => finish(new Error("Trình duyệt không đọc được video. Hãy dùng MP4 (H.264) hoặc WebM."));
      signal?.addEventListener("abort", abort, { once: true });
      if (signal?.aborted) abort(); else video.src = url;
    });
  } finally { URL.revokeObjectURL(url); }
}

export async function uploadVideo(file, { signal, onProgress, onPhase } = {}) {
  validateVideoFile(file);
  validateTeaserDuration(await readVideoDuration(file, signal));
  onPhase?.("Đang tối ưu video…");
  onProgress?.(0);
  const optimized = await optimizeTeaser(file, { signal, onProgress });
  const duration = await readVideoDuration(optimized, signal);
  validateTeaserDuration(duration);
  const { data: ticket } = await postVideoMedia("/admin/video-media/uploads", { size: optimized.size, contentType: "video/mp4", duration }, signal);
  const { Upload } = await import("tus-js-client");
  onPhase?.("Đang tải video…");
  onProgress?.(0);
  await new Promise((resolve, reject) => {
    let settled = false;
    const finish = error => {
      if (settled) return;
      settled = true; signal?.removeEventListener("abort", abort);
      error ? reject(error) : resolve();
    };
    const upload = new Upload(optimized, {
      endpoint: ticket.endpoint,
      headers: { "x-signature": ticket.token },
      metadata: { bucketName: ticket.bucket, objectName: ticket.name, contentType: ticket.contentType, cacheControl: "0" },
      chunkSize: 6 * 1024 * 1024,
      retryDelays: [0, 1000, 3000, 5000, 10000],
      uploadDataDuringCreation: true,
      // Signed capability and resumable URL stay in memory, not localStorage.
      storeFingerprintForResuming: false,
      onProgress: (sent, total) => onProgress?.(Math.round(sent / total * 100)),
      onError: () => finish(new Error("Chưa tải xong video. Kiểm tra kết nối và thử lại; nội dung cũ vẫn được giữ.")),
      onSuccess: () => finish(),
    });
    const abort = () => { void upload.abort().catch(() => {}); finish(new DOMException("Cancelled", "AbortError")); };
    signal?.addEventListener("abort", abort, { once: true });
    if (signal?.aborted) abort(); else upload.start();
  });
  onPhase?.("Đang kiểm tra video đã tải…");
  const { data } = await postVideoMedia(`/admin/video-media/uploads/${ticket.name}/complete`, {}, signal);
  return data;
}

export async function loadVideoPreview(value, signal) {
  if (value.startsWith("/api/video-media/")) {
    const { data } = await apiClient.get(value.replace("/api/video-media/", "/admin/video-media/"), { signal });
    return data;
  }
  const base = import.meta.env.VITE_PUBLIC_SITE_URL || "http://localhost:5173";
  return { url: new URL(value, base).href };
}
