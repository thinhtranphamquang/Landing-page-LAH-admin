import React, { useEffect, useState } from "react";
import { ordersApi } from "../services/ordersApi.js";

const megabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Saved separately from the product form: the PDF and video link are private delivery data, not catalog fields.
// A new product has no id yet: the PDF is uploaded now and the editor links it right after the product is created.
export function StoreDigitalAssetField({ productId, busy, onBusyChange, pendingFile, onPendingChange, pendingFileName }) {
  const creating = !productId;
  const [asset, setAsset] = useState(null);
  const [youtube, setYoutube] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (creating) return undefined;
    let active = true;
    setError("");
    ordersApi.getProductFile(productId).then((result) => {
      if (!active) return;
      if (result.ok) { setAsset(result.data); setYoutube(result.data.youtubeUrl || ""); } else setError(result.message);
    });
    return () => { active = false; };
  }, [creating, productId, retry]);
  const save = async (patch, message) => {
    const result = await ordersApi.saveProductFile(productId, { fileName: asset?.fileName ?? null, youtubeUrl: asset?.youtubeUrl ?? null, ...patch });
    if (!result.ok) { setError(result.message); return; }
    setAsset(result.data); setYoutube(result.data.youtubeUrl || ""); setNotice(message);
  };
  const run = async (task) => {
    setWorking(true); onBusyChange?.(true); setError(""); setNotice("");
    try { await task(); } finally { setWorking(false); onBusyChange?.(false); }
  };
  const upload = (file) => run(async () => {
    if (!file) return;
    const uploaded = await ordersApi.uploadPdf(file);
    if (!uploaded.ok) { setError(uploaded.message); return; }
    if (creating) {
      onPendingChange?.({ fileName: uploaded.fileName, fileSize: file.size });
      setNotice("Đã tải file lên. File sẽ được gắn vào sản phẩm khi bấm Lưu thay đổi.");
      return;
    }
    await save({ fileName: uploaded.fileName }, "Đã lưu file PDF giao cho khách.");
  });
  const current = creating ? { fileName: pendingFile?.fileName ?? null, fileSize: pendingFile?.fileSize ?? null } : asset;
  const disabled = busy || working || !current;
  const unlinked = !creating && asset && !asset.fileName && pendingFileName;
  return (
    <section className="form-section" aria-labelledby="digital-asset-heading">
      <h3 id="digital-asset-heading">File giao cho khách (sản phẩm số)</h3>
      <p>Sau khi khách thanh toán, hệ thống gửi email kèm link tải PDF (riêng tư, 30 ngày, tối đa 5 lượt) và link video nếu có.{" "}
        {creating ? "Chọn file ngay bây giờ; file được gắn vào sản phẩm khi bấm Lưu thay đổi." : "Phần này lưu ngay, không cần bấm Lưu thay đổi."}</p>
      {!current && !error && <p role="status">Đang tải thông tin file…</p>}
      {current && <p>File hiện tại: <strong>{current.fileName ? `PDF · ${megabytes(current.fileSize)}` : "Chưa có file — khách sẽ không nhận được file tự động"}</strong></p>}
      {unlinked && (
        <div className="notice">
          <p>File PDF đã tải lên nhưng chưa gắn vào sản phẩm.</p>
          <button type="button" className="button secondary" disabled={busy || working}
            onClick={() => run(() => save({ fileName: pendingFileName }, "Đã gắn file PDF giao cho khách."))}>Gắn file PDF đã tải</button>
        </div>
      )}
      <div className="video-upload-actions">
        <label className="button secondary" aria-disabled={disabled}>
          {current?.fileName ? "Thay file PDF" : "Tải file PDF"}
          <input aria-label="Tải file PDF giao cho khách" type="file" accept="application/pdf,.pdf" disabled={disabled}
            onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; void upload(file); }} />
        </label>
        {current?.fileName && <button type="button" className="button secondary" disabled={disabled}
          onClick={() => (creating ? (onPendingChange?.(null), setNotice("")) : run(() => save({ fileName: null }, "Đã gỡ file PDF.")))}>Gỡ file PDF</button>}
      </div>
      {creating ? <p className="muted">Link YouTube gửi kèm (không bắt buộc) thêm được sau khi lưu sản phẩm.</p> : (
        <>
          <div className="field">
            <label htmlFor="digital-youtube">Link YouTube gửi kèm (không bắt buộc)</label>
            <input id="digital-youtube" type="url" value={youtube} disabled={disabled} placeholder="https://www.youtube.com/watch?v=…" onChange={(e) => setYoutube(e.target.value)} />
          </div>
          <button type="button" className="button secondary" disabled={disabled || youtube.trim() === (asset?.youtubeUrl || "")}
            onClick={() => run(() => save({ youtubeUrl: youtube.trim() || null }, "Đã lưu link video."))}>Lưu link video</button>
        </>
      )}
      {working && <p role="status">Đang xử lý…</p>}
      {notice && <p role="status" className="muted">{notice}</p>}
      {error && <div role="alert" className="notice is-error"><p>{error}</p>
        {!creating && <button type="button" className="button secondary" onClick={() => setRetry((n) => n + 1)}>Thử lại</button>}</div>}
    </section>
  );
}
