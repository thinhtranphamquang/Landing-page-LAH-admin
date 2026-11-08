import apiClient from "../utils/apiClient";
import { validateVideoFile } from "../utils/videoLoop.js";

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
      video.onloadedmetadata = () => Number.isFinite(video.duration) && video.duration >= 1 && video.duration <= 1800
        ? finish(null, video.duration) : finish(new Error("Video cần dài từ 1 giây đến 30 phút."));
      video.onerror = () => finish(new Error("Trình duyệt không đọc được video. Hãy dùng MP4 (H.264) hoặc WebM."));
      signal?.addEventListener("abort", abort, { once: true });
      if (signal?.aborted) abort(); else video.src = url;
    });
  } finally { URL.revokeObjectURL(url); }
}

export async function uploadVideo(file, { signal, onProgress, onPhase } = {}) {
  const duration = await readVideoDuration(file, signal);
  const { data: ticket } = await apiClient.post("/admin/video-media/uploads", { size: file.size, contentType: file.type, duration }, { signal });
  const { Upload } = await import("tus-js-client");
  onPhase?.("Đang tải video…");
  await new Promise((resolve, reject) => {
    let settled = false;
    const finish = error => {
      if (settled) return;
      settled = true; signal?.removeEventListener("abort", abort);
      error ? reject(error) : resolve();
    };
    const upload = new Upload(file, {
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
  const { data } = await apiClient.post(`/admin/video-media/uploads/${ticket.name}/complete`, {}, { signal });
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
