import React, { useCallback, useEffect, useRef, useState } from "react";
import { Icon, PageHeader } from "./AdminUI";
import { formatVnd, matchLabel, orderStatuses, orderStatusLabel, paymentMethodLabel } from "../services/ordersApiCore.js";
import { ordersApi } from "../services/ordersApi.js";
import { formatDateTime } from "../utils/adminPresentation.js";

// Giai đoạn 3 redesign (spec mục 7.1): bảng đơn bên trái, chi tiết đơn cột phải (≥ 1280px);
// màn hình nhỏ hơn thì chi tiết thay chỗ danh sách và có nút quay lại.
const tone = (status) => (["PAID", "FULFILLED"].includes(status) ? "green" : ["NEEDS_REVIEW", "PAYMENT_INIT_FAILED", "PENDING_PAYMENT"].includes(status) ? "amber" : "neutral");
const matchTone = (value) => (value === "MATCHED" ? "green" : value === "DEBIT_IGNORED" ? "neutral" : "amber");
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const isBounced = (e) => e?.errorCode === "BOUNCED";
const emailStatus = (e) => isBounced(e) ? "Bị trả về" : e.status === "Sent" ? "Đã gửi" : e.status === "Pending" ? "Đang chờ gửi" : e.status === "Failed" ? "Gửi lỗi" : "Đã huỷ";
const emailNote = (e) => [isBounced(e) ? "Địa chỉ không nhận thư" : e.errorCode, `${e.attempts} lần thử`].filter(Boolean).join(" · ");
const emailTone = (e) => (isBounced(e) || e.status === "Failed" ? "is-bad" : e.status === "Sent" ? "is-good" : "");
const emailTime = (e) => e.sentAt || e.createdAt;
const full = (value) => formatDateTime(value);
const narrowQuery = "(max-width: 1279px)";

function OrderStatus({ status }) {
  return <span className={`badge ${tone(status)}`}>{orderStatusLabel(status)}</span>;
}

function OrderDetail({ orderId, onChanged, showToast, onBack }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolution, setResolution] = useState({ to: "PAID", note: "" });
  const [emailChange, setEmailChange] = useState({ email: "", note: "" });
  const titleRef = useRef(null);
  const load = useCallback(async () => {
    setError("");
    const result = await ordersApi.getOrder(orderId);
    if (result.ok) setDetail(result.data); else { setDetail(null); setError(result.message); }
  }, [orderId]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (detail && window.matchMedia?.(narrowQuery).matches) titleRef.current?.focus({ preventScroll: true });
  }, [detail]);
  const act = async (action, success) => {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (!result.ok) { showToast(result.message); return; }
    showToast(success);
    await load(); onChanged();
  };
  const copyCode = async (code) => {
    try { await navigator.clipboard.writeText(code); showToast("Đã sao chép mã đơn."); } catch { showToast("Chưa sao chép được. Hãy chọn mã và sao chép thủ công."); }
  };
  const back = <button type="button" className="button secondary order-back" onClick={onBack}><Icon name="back" size={18} />Danh sách đơn</button>;
  if (error) return <div className="order-detail-body">{back}<div role="alert" className="notice is-error"><p>{error}</p><button type="button" className="button secondary" onClick={load}>Thử lại</button></div></div>;
  if (!detail) return <div className="order-detail-body">{back}<p role="status" className="muted">Đang tải chi tiết đơn…</p></div>;
  const { order, items, transactions, emails } = detail;
  const paid = order.paidAt && ["PAID", "FULFILLED", "NEEDS_REVIEW"].includes(order.status);
  const timeline = [...emails].sort((a, b) => new Date(emailTime(b)) - new Date(emailTime(a)));
  const lastBounced = isBounced(timeline[0]);
  return (
    <div className="order-detail-body" key={order.id}>
      {back}
      <div className="order-head">
        <h2 id="order-detail-title" ref={titleRef} tabIndex={-1}>
          <span className="sr-only">Đơn </span><span className="mono">{order.orderCode}</span>
        </h2>
        <button type="button" className="copy-button" aria-label="Sao chép mã đơn" onClick={() => copyCode(order.orderCode)}><Icon name="copy" size={16} /></button>
        <OrderStatus status={order.status} />
      </div>
      <p className="order-customer">
        {order.customerName}
        <span>{order.customerEmail}</span>
        {order.customerPhone && <span>{order.customerPhone}</span>}
      </p>
      {order.reviewReason && <div className="notice amber"><Icon name="info" /><div><strong>Lý do cần kiểm tra</strong><p>{order.reviewReason}</p></div></div>}

      {order.status === "NEEDS_REVIEW" && (
        <form className="order-action-card" onSubmit={(e) => { e.preventDefault(); void act(() => ordersApi.resolve(order.id, resolution.to, resolution.note.trim()), "Đã cập nhật đơn."); }}>
          <h3>Xử lý đơn cần kiểm tra</h3>
          <p className="muted">Đối chiếu sao kê ngân hàng trước. Hoàn tiền thực hiện trên cổng VietQR/ngân hàng, sau đó ghi nhận tại đây.</p>
          <div className="field">
            <label htmlFor="resolve-to">Kết quả</label>
            <select id="resolve-to" value={resolution.to} disabled={busy} onChange={(e) => setResolution((r) => ({ ...r, to: e.target.value }))}>
              <option value="PAID">Chấp nhận thanh toán và giao hàng</option>
              <option value="REFUNDED">Đã hoàn tiền</option>
              <option value="CANCELLED">Huỷ đơn</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="resolve-note">Ghi chú</label>
            <textarea id="resolve-note" rows={3} maxLength={500} aria-describedby="resolve-note-hint" value={resolution.note} disabled={busy} onChange={(e) => setResolution((r) => ({ ...r, note: e.target.value }))} />
            <span className="field-hint" id="resolve-note-hint">Bắt buộc, ít nhất 3 ký tự.</span>
          </div>
          <div><button type="submit" className="button primary" disabled={busy || resolution.note.trim().length < 3}>Lưu kết quả</button></div>
        </form>
      )}
      {order.status !== "NEEDS_REVIEW" && (paid || ["PENDING_PAYMENT", "EXPIRED"].includes(order.status)) && (
        <div className="order-actions">
          {paid && <button type="button" className="button primary" disabled={busy} onClick={() => act(() => ordersApi.resendEmail(order.id), "Đã xếp lịch gửi lại email.")}>Gửi lại email giao hàng</button>}
          {["PENDING_PAYMENT", "EXPIRED"].includes(order.status) && <button type="button" className="button secondary" disabled={busy} onClick={() => act(() => ordersApi.reconcile(order.id), "Đã kiểm tra lại với VietQR.")}>Kiểm tra lại với VietQR</button>}
        </div>
      )}

      <section className="order-section" aria-labelledby="order-info-title">
        <h3 id="order-info-title">Thông tin đơn</h3>
        <dl className="order-facts">
          <dt>Tổng tiền</dt><dd>{formatVnd(order.total)}</dd>
          <dt>Nội dung chuyển khoản</dt><dd className="mono">{order.transferContent}</dd>
          <dt>Phương thức</dt><dd>{paymentMethodLabel(order.paymentMethod)}</dd>
          <dt>Tạo lúc</dt><dd>{full(order.createdAt)}</dd>
          <dt>Hạn thanh toán</dt><dd>{full(order.expiresAt)}</dd>
          <dt>Thanh toán lúc</dt><dd>{full(order.paidAt)}</dd>
          <dt>Giao hàng lúc</dt><dd>{full(order.fulfilledAt)}</dd>
        </dl>
      </section>

      <section className="order-section" aria-labelledby="order-items-title">
        <h3 id="order-items-title">Sản phẩm</h3>
        <ul className="order-lines">{items.map((item) => <li key={item.productId}><span>{item.title} <span className="muted">× {item.quantity}</span></span><span className="num">{formatVnd(item.lineTotal)}</span></li>)}</ul>
      </section>

      <section className="order-section" aria-labelledby="order-tx-title">
        <h3 id="order-tx-title">Thanh toán</h3>
        {transactions.length ? (
          <ul className="order-lines">{transactions.map((t) => (
            <li key={t.id} className="order-tx">
              <div className="order-tx-top"><span className={`badge ${matchTone(t.matchResult)}`}>{matchLabel(t.matchResult)}</span><span className="num">{formatVnd(t.amount)}</span></div>
              <p className="muted">{paymentMethodLabel(t.provider)} · <span className="mono">{t.referenceNumber}</span>{t.source === "RECONCILE" ? " · đối soát" : ""}<br />{full(t.transactionTime || t.receivedAt)}</p>
            </li>))}
          </ul>
        ) : <p className="muted">Chưa nhận giao dịch nào.</p>}
      </section>

      <section className="order-section" aria-labelledby="order-email-title">
        <h3 id="order-email-title">Email giao hàng</h3>
        {timeline.length ? (
          <ol className="order-timeline">{timeline.map((e) => (
            <li key={e.id} className={emailTone(e)}>
              <div className="order-timeline-top"><span>{emailStatus(e)}</span><span className="muted">{full(emailTime(e))}</span></div>
              <p className="muted">{emailNote(e)}</p>
            </li>))}
          </ol>
        ) : <p className="muted">Chưa gửi email.</p>}
        {paid && order.status !== "NEEDS_REVIEW" && (
          <details className="order-disclosure" open={lastBounced || undefined}>
            <summary>Đổi email nhận hàng</summary>
            <form onSubmit={(e) => {
              e.preventDefault();
              const email = emailChange.email.trim();
              if (!window.confirm(`Đổi email nhận hàng thành ${email} và gửi lại link tải? Link cũ sẽ hết hiệu lực.`)) return;
              void act(() => ordersApi.changeEmail(order.id, email, emailChange.note.trim()), "Đã đổi email và xếp lịch gửi lại.").then(() => setEmailChange({ email: "", note: "" }));
            }}>
              <p className="muted">Dùng khi khách gõ nhầm email hoặc email bị trả về. Link tải đã gửi tới địa chỉ cũ sẽ bị vô hiệu, rồi email giao hàng mới được gửi tới địa chỉ mới.</p>
              <div className="field">
                <label htmlFor="change-email">Email mới</label>
                <input id="change-email" type="email" maxLength={254} autoComplete="off" value={emailChange.email} disabled={busy} onChange={(e) => setEmailChange((c) => ({ ...c, email: e.target.value }))} />
              </div>
              <div className="field">
                <label htmlFor="change-email-note">Ghi chú</label>
                <input id="change-email-note" maxLength={300} aria-describedby="change-email-note-hint" value={emailChange.note} disabled={busy} onChange={(e) => setEmailChange((c) => ({ ...c, note: e.target.value }))} />
                <span className="field-hint" id="change-email-note-hint">Bắt buộc. Ví dụ: khách xác nhận qua điện thoại.</span>
              </div>
              <div><button type="submit" className="button secondary" disabled={busy || !EMAIL_PATTERN.test(emailChange.email.trim()) || emailChange.note.trim().length < 3}>Đổi email và gửi lại</button></div>
            </form>
          </details>
        )}
      </section>
    </div>
  );
}

export function OrdersPage({ showToast }) {
  const [filters, setFilters] = useState({ status: "", q: "", page: 1 });
  const [query, setQuery] = useState("");
  const [state, setState] = useState({ loading: true });
  const [selected, setSelected] = useState(null);
  const [unmatched, setUnmatched] = useState(null);
  const [reload, setReload] = useState(0);
  const rowButtons = useRef({});
  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true }));
    ordersApi.listOrders(filters).then((result) => { if (active) setState({ loading: false, ...result }); });
    return () => { active = false; };
  }, [filters, reload]);
  useEffect(() => {
    let active = true;
    ordersApi.listUnmatched().then((result) => { if (active) setUnmatched(result); });
    return () => { active = false; };
  }, [reload]);
  const refresh = () => setReload((n) => n + 1);
  const open = (id) => {
    setSelected(id);
    if (window.matchMedia?.(narrowQuery).matches) window.scrollTo({ top: 0 });
  };
  const back = () => {
    const id = selected;
    setSelected(null);
    window.setTimeout(() => rowButtons.current[id]?.focus(), 0);
  };
  const now = new Date();
  return (
    <>
      <PageHeader description="Theo dõi đơn hàng, đối soát thanh toán và gửi lại email giao sản phẩm số." />
      <div className={`orders-layout ${selected ? "has-detail" : ""}`}>
        <div className="orders-main">
          <form className="orders-toolbar" role="search" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, q: query.trim(), page: 1 })); }}>
            <div className="search-box">
              <Icon name="search" />
              <label className="sr-only" htmlFor="order-search">Tìm theo mã đơn hoặc email</label>
              <input id="order-search" type="search" placeholder="Tìm mã đơn hoặc email" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <label className="status-filter">
              <span className="sr-only">Lọc trạng thái</span>
              <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}>
                <option value="">Tất cả trạng thái</option>
                {orderStatuses.map((s) => <option key={s} value={s}>{orderStatusLabel(s)}</option>)}
              </select>
            </label>
            <button type="button" className={`button secondary orders-refresh${state.loading ? " is-loading" : ""}`} disabled={state.loading} onClick={refresh}><Icon name="refresh" size={18} />Tải lại</button>
          </form>

          <section className="panel orders-list" aria-label="Danh sách đơn hàng">
            {state.loading && <p role="status" className="orders-message muted">Đang tải đơn hàng…</p>}
            {!state.loading && !state.ok && <div role="alert" className="notice is-error orders-message"><p>{state.message}</p><button type="button" className="button secondary" onClick={refresh}>Thử lại</button></div>}
            {!state.loading && state.ok && (state.items.length ? (
              <table className="orders-table">
                <thead><tr><th scope="col">Mã đơn</th><th scope="col">Khách hàng</th><th scope="col" className="num">Tổng tiền</th><th scope="col">Trạng thái</th><th scope="col">Tạo lúc</th></tr></thead>
                <tbody>{state.items.map((o) => (
                  <tr key={o.id} aria-selected={selected === o.id} onClick={() => open(o.id)}>
                    <td className="c-code"><button type="button" ref={(el) => { rowButtons.current[o.id] = el; }} className="row-link mono" onClick={(e) => { e.stopPropagation(); open(o.id); }}>{o.orderCode}</button></td>
                    <td className="c-cust"><span title={o.customerName}>{o.customerName}</span><span className="muted" title={o.customerEmail}>{o.customerEmail}</span></td>
                    <td className="c-total num">{formatVnd(o.total)}</td>
                    <td className="c-status"><OrderStatus status={o.status} /></td>
                    <td className="c-when muted" title={full(o.createdAt)}>{formatDateTime(o.createdAt, { short: true, now })}</td>
                  </tr>))}
                </tbody>
              </table>
            ) : <p className="orders-message muted">{filters.q || filters.status ? "Không có đơn nào khớp bộ lọc." : "Chưa có đơn hàng nào."}</p>)}
            {state.ok && (filters.page > 1 || state.hasMore) && (
              <div className="orders-pager">
                <button type="button" className="button secondary" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Trang trước</button>
                <button type="button" className="button secondary" disabled={!state.hasMore} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Trang sau</button>
              </div>
            )}
          </section>

          {unmatched?.ok && !unmatched.items.length && <p className="orders-note muted">Không có giao dịch chưa khớp đơn.</p>}
          {(!unmatched || !unmatched.ok || unmatched.items.length > 0) && (
            <section className="panel orders-unmatched" aria-labelledby="unmatched-title">
              <div className="orders-panel-head">
                <h2 id="unmatched-title">Giao dịch chưa khớp đơn</h2>
                <p className="muted">Tiền đã vào tài khoản nhưng không khớp đơn nào đang chờ.</p>
              </div>
              {!unmatched && <p role="status" className="orders-message muted">Đang tải giao dịch…</p>}
              {unmatched && !unmatched.ok && <div role="alert" className="notice is-error orders-message"><p>{unmatched.message}</p></div>}
              {unmatched?.ok && (
                <table className="unmatched-table">
                  <thead><tr><th scope="col">Thời gian</th><th scope="col">Lý do</th><th scope="col">Mã giao dịch</th><th scope="col">Nội dung chuyển khoản</th><th scope="col" className="num">Số tiền</th></tr></thead>
                  <tbody>{unmatched.items.map((t) => (
                    <tr key={t.id}>
                      <td className="muted">{full(t.transactionTime || t.receivedAt)}</td>
                      <td><span className={`badge ${matchTone(t.matchResult)}`}>{matchLabel(t.matchResult)}</span> <span className="muted">{paymentMethodLabel(t.provider)}</span></td>
                      <td className="mono">{t.referenceNumber}</td>
                      <td>{t.content}</td>
                      <td className="num">{formatVnd(t.amount)}</td>
                    </tr>))}
                  </tbody>
                </table>
              )}
            </section>
          )}
        </div>

        <section className="panel orders-detail" aria-label="Chi tiết đơn hàng">
          {selected
            ? <OrderDetail key={selected} orderId={selected} onChanged={refresh} showToast={showToast} onBack={back} />
            : <p className="orders-empty muted">Chọn một đơn để xem chi tiết.</p>}
        </section>
      </div>
    </>
  );
}
