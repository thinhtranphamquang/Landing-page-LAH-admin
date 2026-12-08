import React, { useCallback, useEffect, useState } from "react";
import { Icon, PageHeader } from "./AdminUI";
import { formatVnd, matchLabel, orderStatuses, orderStatusLabel, paymentMethodLabel } from "../services/ordersApiCore.js";
import { ordersApi } from "../services/ordersApi.js";

const tone = (status) => (["PAID", "FULFILLED"].includes(status) ? "green" : ["NEEDS_REVIEW", "PAYMENT_INIT_FAILED"].includes(status) ? "amber" : "neutral");
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const emailStatus = (e) => e.errorCode === "BOUNCED" ? "Bị trả về (địa chỉ không nhận thư)" : e.status === "Sent" ? "Đã gửi" : e.status === "Pending" ? "Đang chờ gửi" : e.status === "Failed" ? "Gửi lỗi" : "Đã huỷ";
const when = (value) => (value ? new Date(value).toLocaleString("vi-VN") : "—");

function OrderStatus({ status }) {
  return <span className={`badge ${tone(status)}`}><span className="status-dot" />{orderStatusLabel(status)}</span>;
}

function OrderDetail({ orderId, onChanged, showToast }) {
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolution, setResolution] = useState({ to: "PAID", note: "" });
  const [emailChange, setEmailChange] = useState({ email: "", note: "" });
  const load = useCallback(async () => {
    setError("");
    const result = await ordersApi.getOrder(orderId);
    if (result.ok) setDetail(result.data); else { setDetail(null); setError(result.message); }
  }, [orderId]);
  useEffect(() => { void load(); }, [load]);
  const act = async (action, success) => {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (!result.ok) { showToast(result.message); return; }
    showToast(success);
    await load(); onChanged();
  };
  if (error) return <div role="alert" className="notice is-error"><p>{error}</p><button type="button" className="button secondary" onClick={load}>Thử lại</button></div>;
  if (!detail) return <p role="status">Đang tải chi tiết đơn…</p>;
  const { order, items, transactions, emails } = detail;
  const paid = order.paidAt && ["PAID", "FULFILLED", "NEEDS_REVIEW"].includes(order.status);
  return (
    <section className="panel order-detail" aria-labelledby="order-detail-title">
      <div className="collection-heading">
        <div>
          <h2 id="order-detail-title">Đơn <span className="mono">{order.orderCode}</span></h2>
          <p>{order.customerName} · {order.customerEmail}{order.customerPhone ? ` · ${order.customerPhone}` : ""} · {paymentMethodLabel(order.paymentMethod)}</p>
        </div>
        <OrderStatus status={order.status} />
      </div>
      {order.reviewReason && <div className="notice amber"><Icon name="info" /><div><strong>Ghi chú kiểm tra</strong><p>{order.reviewReason}</p></div></div>}
      <dl className="order-facts">
        <div><dt>Tổng tiền</dt><dd>{formatVnd(order.total)}</dd></div>
        <div><dt>Nội dung chuyển khoản</dt><dd className="mono">{order.transferContent}</dd></div>
        <div><dt>Tạo lúc</dt><dd>{when(order.createdAt)}</dd></div>
        <div><dt>Hạn thanh toán</dt><dd>{when(order.expiresAt)}</dd></div>
        <div><dt>Thanh toán lúc</dt><dd>{when(order.paidAt)}</dd></div>
        <div><dt>Giao hàng lúc</dt><dd>{when(order.fulfilledAt)}</dd></div>
      </dl>
      <h3>Sản phẩm</h3>
      <ul className="order-lines">{items.map((item) => <li key={item.productId}><span>{item.title} × {item.quantity}</span><strong>{formatVnd(item.lineTotal)}</strong></li>)}</ul>
      <h3>Giao dịch thanh toán</h3>
      {transactions.length ? <ul className="order-lines">{transactions.map((t) => <li key={t.id}><span>{paymentMethodLabel(t.provider)} · {matchLabel(t.matchResult)} · {t.referenceNumber} · {when(t.transactionTime || t.receivedAt)}{t.source === "RECONCILE" ? " · đối soát" : ""}</span><strong>{formatVnd(t.amount)}</strong></li>)}</ul> : <p className="muted">Chưa nhận giao dịch nào.</p>}
      <h3>Email giao hàng</h3>
      {emails.length ? <ul className="order-lines">{emails.map((e) => <li key={e.id}><span>{emailStatus(e)}{e.errorCode && e.errorCode !== "BOUNCED" ? ` · ${e.errorCode}` : ""} · {e.attempts} lần thử</span><span>{when(e.sentAt || e.createdAt)}</span></li>)}</ul> : <p className="muted">Chưa có email.</p>}
      <div className="video-upload-actions">
        {["PENDING_PAYMENT", "EXPIRED"].includes(order.status) && <button type="button" className="button secondary" disabled={busy} onClick={() => act(() => ordersApi.reconcile(order.id), "Đã kiểm tra lại với VietQR.")}>Kiểm tra lại với VietQR</button>}
        {paid && <button type="button" className="button secondary" disabled={busy} onClick={() => act(() => ordersApi.resendEmail(order.id), "Đã xếp lịch gửi lại email.")}>Gửi lại email giao hàng</button>}
      </div>
      {paid && (
        <form className="form-section order-resolve" onSubmit={(e) => {
          e.preventDefault();
          const email = emailChange.email.trim();
          if (!window.confirm(`Đổi email nhận hàng thành ${email} và gửi lại link tải? Link cũ sẽ hết hiệu lực.`)) return;
          void act(() => ordersApi.changeEmail(order.id, email, emailChange.note.trim()), "Đã đổi email và xếp lịch gửi lại.").then(() => setEmailChange({ email: "", note: "" }));
        }}>
          <h3>Đổi email nhận hàng</h3>
          <p className="muted">Dùng khi khách gõ nhầm email hoặc email bị trả về. Link tải đã gửi tới địa chỉ cũ sẽ bị vô hiệu, rồi email giao hàng mới được gửi tới địa chỉ mới.</p>
          <div className="field">
            <label htmlFor="change-email">Email mới</label>
            <input id="change-email" type="email" maxLength={254} autoComplete="off" value={emailChange.email} disabled={busy} onChange={(e) => setEmailChange((c) => ({ ...c, email: e.target.value }))} />
          </div>
          <div className="field">
            <label htmlFor="change-email-note">Ghi chú (bắt buộc, ví dụ: khách xác nhận qua điện thoại)</label>
            <input id="change-email-note" maxLength={300} value={emailChange.note} disabled={busy} onChange={(e) => setEmailChange((c) => ({ ...c, note: e.target.value }))} />
          </div>
          <button type="submit" className="button secondary" disabled={busy || !EMAIL_PATTERN.test(emailChange.email.trim()) || emailChange.note.trim().length < 3}>Đổi email và gửi lại</button>
        </form>
      )}
      {order.status === "NEEDS_REVIEW" && (
        <form className="form-section order-resolve" onSubmit={(e) => { e.preventDefault(); void act(() => ordersApi.resolve(order.id, resolution.to, resolution.note.trim()), "Đã cập nhật đơn."); }}>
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
            <label htmlFor="resolve-note">Ghi chú (bắt buộc)</label>
            <textarea id="resolve-note" rows={3} maxLength={500} value={resolution.note} disabled={busy} onChange={(e) => setResolution((r) => ({ ...r, note: e.target.value }))} />
          </div>
          <button type="submit" className="button" disabled={busy || resolution.note.trim().length < 3}>Lưu kết quả</button>
        </form>
      )}
    </section>
  );
}

export function OrdersPage({ showToast }) {
  const [filters, setFilters] = useState({ status: "", q: "", page: 1 });
  const [query, setQuery] = useState("");
  const [state, setState] = useState({ loading: true });
  const [selected, setSelected] = useState(null);
  const [unmatched, setUnmatched] = useState(null);
  const [reload, setReload] = useState(0);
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
  return (
    <>
      <PageHeader title="Đơn hàng" description="Theo dõi đơn hàng, đối soát thanh toán và gửi lại email giao sản phẩm số." />
      <section className="panel collection-panel" aria-label="Danh sách đơn hàng">
        <div className="collection-heading">
          <div><h2>Danh sách đơn{state.ok && <span className="count-tag">{state.items.length}{state.hasMore ? "+" : ""}</span>}</h2><p>Mới nhất ở trên. Đơn “Cần kiểm tra” cần đối chiếu sao kê.</p></div>
          <div className="collection-status">
            <button className="icon-button" aria-label="Tải lại danh sách" disabled={state.loading} onClick={refresh}><Icon name="refresh" /></button>
          </div>
        </div>
        <form className="collection-toolbar" role="search" onSubmit={(e) => { e.preventDefault(); setFilters((f) => ({ ...f, q: query.trim(), page: 1 })); }}>
          <div className="search-box">
            <Icon name="search" />
            <label className="sr-only" htmlFor="order-search">Tìm theo mã đơn hoặc email</label>
            <input id="order-search" type="search" placeholder="Mã đơn hoặc email…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <label className="status-filter">
            <span className="sr-only">Lọc trạng thái</span>
            <select value={filters.status} onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))}>
              <option value="">Tất cả trạng thái</option>
              {orderStatuses.map((s) => <option key={s} value={s}>{orderStatusLabel(s)}</option>)}
            </select>
          </label>
        </form>
        {state.loading && <p role="status">Đang tải đơn hàng…</p>}
        {!state.loading && !state.ok && <div role="alert" className="notice is-error"><p>{state.message}</p><button type="button" className="button secondary" onClick={refresh}>Thử lại</button></div>}
        {!state.loading && state.ok && (state.items.length ? (
          <div className="table-wrap">
            <table className="content-table">
              <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng tiền</th><th>Trạng thái</th><th>Tạo lúc</th></tr></thead>
              <tbody>{state.items.map((o) => (
                <tr key={o.id} aria-selected={selected === o.id}>
                  <td><button type="button" className="link-button" onClick={() => setSelected(o.id)}>{o.orderCode}</button></td>
                  <td>{o.customerName}<br /><small>{o.customerEmail}</small>{o.customerPhone && <><br /><small>{o.customerPhone}</small></>}</td>
                  <td>{formatVnd(o.total)}</td>
                  <td><OrderStatus status={o.status} /><br /><small>{paymentMethodLabel(o.paymentMethod)}</small></td>
                  <td>{when(o.createdAt)}</td>
                </tr>))}
              </tbody>
            </table>
          </div>
        ) : <p className="muted">Chưa có đơn hàng phù hợp.</p>)}
        {state.ok && (filters.page > 1 || state.hasMore) && (
          <div className="video-upload-actions">
            <button type="button" className="button secondary" disabled={filters.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>Trang trước</button>
            <button type="button" className="button secondary" disabled={!state.hasMore} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>Trang sau</button>
          </div>
        )}
      </section>
      {selected && <OrderDetail key={selected} orderId={selected} onChanged={refresh} showToast={showToast} />}
      <section className="panel collection-panel" aria-labelledby="unmatched-title">
        <div className="collection-heading"><div><h2 id="unmatched-title">Giao dịch chưa khớp đơn</h2><p>Tiền đã vào tài khoản nhưng không khớp một đơn đang chờ (sai số tiền, trả trễ, không rõ mã đơn…).</p></div></div>
        {!unmatched && <p role="status">Đang tải giao dịch…</p>}
        {unmatched && !unmatched.ok && <div role="alert" className="notice is-error"><p>{unmatched.message}</p></div>}
        {unmatched?.ok && (unmatched.items.length ? (
          <ul className="order-lines">{unmatched.items.map((t) => <li key={t.id}><span>{paymentMethodLabel(t.provider)} · {matchLabel(t.matchResult)} · {t.referenceNumber} · “{t.content}” · {when(t.transactionTime || t.receivedAt)}</span><strong>{formatVnd(t.amount)}</strong></li>)}</ul>
        ) : <p className="muted">Không có giao dịch nào cần xử lý.</p>)}
      </section>
    </>
  );
}
