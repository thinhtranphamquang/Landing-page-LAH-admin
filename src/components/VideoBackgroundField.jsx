import React, { useEffect, useRef, useState } from "react";
import { loadVideoPreview, uploadVideo } from "../services/videoMediaApi";
import { formatVideoTime, parseVideoTime, videoLoopError } from "../utils/videoLoop.js";
import { isDirectVideoUrl } from "../utils/contentMedia.js";

export function VideoBackgroundField({ draft, errors, busy, onBusyChange, onChange, onDuration }) {
  const media = useRef(null), controller = useRef(null);
  const [preview, setPreview] = useState("");
  const [duration, setDuration] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState("");
  const [looping, setLooping] = useState(false);
  const [retry, setRetry] = useState(0);
  const start = parseVideoTime(draft.teaserStartSeconds), end = parseVideoTime(draft.teaserEndSeconds);
  const rangeError = videoLoopError(draft.teaserStartSeconds, draft.teaserEndSeconds, duration ?? 1800);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    const abort = new AbortController();
    setPreview(""); setDuration(null); onDuration(null); setLooping(false); setError("");
    if (!draft.teaserUrl || !isDirectVideoUrl(draft.teaserUrl)) { setLoading(false); return () => abort.abort(); }
    setLoading(true);
    loadVideoPreview(draft.teaserUrl, abort.signal).then(result => {
      if (!abort.signal.aborted) { setPreview(result.url); setLoading(false); }
    }).catch(() => { if (!abort.signal.aborted) { setLoading(false); setError("Chưa tải được video xem trước. Kiểm tra link hoặc thử lại."); } });
    return () => abort.abort();
  }, [draft.teaserUrl, retry, onDuration]);
  useEffect(() => { setLooping(false); media.current?.pause(); }, [draft.teaserStartSeconds, draft.teaserEndSeconds]);
  const upload = async file => {
    if (!file || busy || controller.current) return;
    const abort = new AbortController(); controller.current = abort;
    setUploading(true); onBusyChange(true); setError(""); setProgress(0); setPhase("Đang đọc video…");
    try {
      const result = await uploadVideo(file, { signal: abort.signal, onProgress: setProgress, onPhase: setPhase });
      if (!abort.signal.aborted) onChange({ teaserUrl: result.teaserUrl, teaserStartSeconds: 0, teaserEndSeconds: Math.min(15, result.duration) });
    } catch (err) {
      if (!abort.signal.aborted) setError(err.message && !err.isAxiosError ? err.message : "Chưa tải được video. Kiểm tra kết nối hoặc cấu hình kho video rồi thử lại.");
    } finally {
      controller.current = null; setUploading(false); onBusyChange(false);
    }
  };
  const previewLoop = async () => {
    if (!media.current || rangeError || !duration) return;
    media.current.currentTime = start ?? 0;
    setLooping(true);
    try { await media.current.play(); } catch { setLooping(false); setError("Chưa phát được video. Thử tải lại hoặc chọn định dạng MP4 (H.264)."); }
  };
  const loopTick = event => {
    if (looping && event.currentTarget.currentTime >= (end ?? Math.min(15, duration))) event.currentTarget.currentTime = start ?? 0;
  };
  return <section className="form-section video-background-editor" aria-labelledby="video-background-heading">
    <h3 id="video-background-heading">Video nền & đoạn lặp</h3>
    <p>Tải MP4/WebM tối đa 50 MB, dài tối đa 30 phút. Nên dùng 720p/1080p. Chọn đoạn lặp 1–60 giây; file gốc không bị cắt hoặc thay đổi.</p>
    <div className="video-upload-actions">
      <label className="button secondary" aria-disabled={busy}>
        {draft.teaserUrl ? "Thay video nền" : "Tải video nền"}
        <input aria-label="Tải video nền" type="file" accept="video/mp4,video/webm,.mp4,.webm" disabled={busy}
          onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; void upload(file); }} />
      </label>
      {uploading && <button type="button" className="button secondary" onClick={() => controller.current?.abort()}>Hủy tải video</button>}
    </div>
    {uploading && <div role="status"><p>{phase} {progress}%</p><progress max="100" value={progress} aria-label="Tiến trình tải video" /></div>}
    <div className="field">
      <label htmlFor="content-teaserUrl">Link video nền (hoặc tải file ở trên)</label>
      <input id="content-teaserUrl" type="text" value={draft.teaserUrl || ""} disabled={busy} aria-invalid={!!errors.teaserUrl}
        onChange={e => onChange({ teaserUrl: e.target.value, teaserStartSeconds: null, teaserEndSeconds: null })} />
      <small>Link MP4/WebM trực tiếp. Để trống thì website dùng ảnh bìa. Nút Play trên website dùng link YouTube riêng.</small>
      {errors.teaserUrl && <p className="field-error">{errors.teaserUrl}</p>}
    </div>
    {loading && <p role="status">Đang tải video xem trước…</p>}
    {preview && <video ref={media} src={preview} controls muted playsInline preload="metadata"
      onLoadedMetadata={e => {
        const length = e.currentTarget.duration;
        if (!Number.isFinite(length) || length < 1 || length > 1800) { setError("Video cần có thời lượng từ 1 giây đến 30 phút."); return; }
        setDuration(length); onDuration(length);
        if (start === null && end === null) onChange({ teaserStartSeconds: 0, teaserEndSeconds: Math.min(15, length) });
      }} onTimeUpdate={loopTick} onEnded={() => { if (looping) void previewLoop(); }}
      onError={() => { setDuration(null); onDuration(null); setLooping(false); setError("Không phát được video hoặc link xem trước đã hết hạn. Bấm Thử lại."); }} />}
    {duration !== null && <p>Thời lượng video: <strong>{formatVideoTime(duration)}</strong></p>}
    <div className="field-grid">
      {[["teaserStartSeconds", "Bắt đầu"], ["teaserEndSeconds", "Kết thúc"]].map(([key, label]) => <div className="field" key={key}>
        <label htmlFor={`content-${key}`}>{label} (phút:giây)</label>
        <input id={`content-${key}`} type="text" inputMode="decimal" placeholder={key === "teaserStartSeconds" ? "00:00" : "00:15"}
          disabled={busy || !draft.teaserUrl} value={typeof draft[key] === "number" ? formatVideoTime(draft[key]) : draft[key] ?? ""}
          aria-invalid={!!(errors[key] || rangeError)} aria-describedby="video-loop-feedback"
          onChange={e => onChange({ [key]: e.target.value })} />
        <button type="button" className="button secondary" disabled={busy || !duration} onClick={() => onChange({ [key]: Math.round((media.current?.currentTime || 0) * 100) / 100 })}>Lấy thời điểm đang xem</button>
      </div>)}
    </div>
    <p id="video-loop-feedback" className={rangeError || errors.teaserEndSeconds ? "field-error" : ""}>
      {rangeError || errors.teaserEndSeconds || (Number.isFinite(start) && Number.isFinite(end) ? `Độ dài đoạn lặp: ${(end - start).toFixed(2)} giây` : "Chọn hai mốc để phát thử đoạn lặp.")}
    </p>
    <div className="video-upload-actions">
      <button type="button" className="button secondary" disabled={busy || !duration || !!rangeError} onClick={looping ? () => { setLooping(false); media.current?.pause(); } : previewLoop}>{looping ? "Dừng xem thử" : "Phát thử đoạn lặp"}</button>
      {draft.teaserUrl && <button type="button" className="button secondary" disabled={busy} onClick={() => onChange({ teaserUrl: "", teaserStartSeconds: null, teaserEndSeconds: null })}>Bỏ video nền</button>}
    </div>
    {error && <div role="alert" className="notice is-error"><p>{error}</p><button type="button" className="button secondary" disabled={busy} onClick={() => setRetry(n => n + 1)}>Thử lại</button></div>}
    <p className="muted">Tải xong chưa xuất bản. Bấm Lưu thay đổi để lưu video và hai mốc; nội dung nháp chỉ quản trị viên xem được.</p>
  </section>;
}
