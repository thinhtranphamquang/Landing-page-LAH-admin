import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { moduleConfigs } from "../data/adminData";
import {
  fieldLabel,
  hints,
  navigation,
  optionLabels,
  pageHref,
  pages,
} from "../data/adminUi";
import { getAdminEndpoint } from "../services/adminEndpoints";
import { uploadImage, loadPrivateImage } from "../services/mediaApi";
import { VideoBackgroundField } from "./VideoBackgroundField";
import { StoreDigitalAssetField } from "./StoreDigitalAssetField";
import { ordersApi } from "../services/ordersApi.js";
import {
  createAdminItem,
  updateAdminItem,
  deleteAdminItem,
} from "../services/adminApi";
import {
  filterItems,
  formatDateTime,
  mutationMessage,
  safeLink,
  validateDraft,
} from "../utils/adminPresentation";

const publicSite = (
  import.meta.env.VITE_PUBLIC_SITE_URL || "http://127.0.0.1:5173"
).replace(/\/$/, "");
const iconPaths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  article: "M5 3h14v18H5z M8 7h8 M8 11h8 M8 15h5",
  music:
    "M9 18V5l11-2v13 M9 9l11-2 M9 18a3 3 0 1 1-3-3c2 0 3 1 3 3 M20 16a3 3 0 1 1-3-3c2 0 3 1 3 3",
  video: "M3 5h18v14H3z m7 4 5 3-5 3z",
  calendar: "M4 5h16v16H4z M4 10h16 M8 2v6 M16 2v6 M8 14h2 M14 14h2",
  image: "M3 3h18v18H3z m0 14 6-6 8 10 m-3-4 3-3 4 4 M15 7h.01",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a8 8 0 0 1 16 0v2",
  bag: "M4 7h16l1 14H3Z M8 8V6a4 4 0 0 1 8 0v2",
  mail: "M3 5h18v14H3z m0 0 9 8 9-8",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2",
  plus: "M12 5v14 M5 12h14",
  arrow: "M5 12h14 m-5-5 5 5-5 5",
  external: "M14 3h7v7 M21 3l-11 11 M10 3H3v18h18v-7",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 m-2 5 6 6",
  close: "m6 6 12 12 M18 6 6 18",
  check: "m5 12 4 4L19 6",
  help: "M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 3 M12 17h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  logout: "M9 3H3v18h6 M9 12h12 m-5-5 5 5-5 5",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  edit: "m4 16 12-12 4 4L8 20H4Z m9-9 4 4",
  trash: "M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7",
  // Mũi tên vòng một chiều: dễ nhận ra là "tải lại" hơn cặp mũi tên đối nhau cũ.
  refresh: "M20 12a8 8 0 1 1-2.34-5.66 M20 4v5h-5",
  info: "M12 11v6 M12 7h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  lock: "M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4",
  chevron: "m9 5 7 7-7 7",
  chevronDown: "m6 9 6 6 6-6",
  back: "m15 5-7 7 7 7",
  copy: "M9 9h11v11H9z M15 9V4H4v11h5",
  more: "M5 12h.01 M12 12h.01 M19 12h.01",
};
export function Icon({ name, size = 20, weight = 1.6 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={iconPaths[name] || iconPaths.article} />
    </svg>
  );
}
export function Toast({ toast, onDismiss }) {
  return toast ? (
    <div className="toast" role="status">
      <Icon name="info" />
      <span>{toast}</span>
      <button
        className="icon-button"
        aria-label="Đóng thông báo"
        onClick={onDismiss}
      >
        <Icon name="close" />
      </button>
    </div>
  ) : null;
}
function Modal({ title, children, onClose, className = "", busy = false }) {
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current;
    dialog.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = oldOverflow;
      if (previous?.isConnected) previous.focus();
      else document.querySelector(".topbar-title")?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-labelledby={id}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = Array.from(event.currentTarget.querySelectorAll(
          'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]',
        )).filter(element => element.getClientRects().length > 0);
        const first = controls[0];
        const last = controls.at(-1);
        if (!first) { event.preventDefault(); return; }
        if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <header className="modal-header">
        <h2 id={id}>{title}</h2>
        <button
          type="button"
          className="icon-button"
          aria-label="Đóng"
          disabled={busy}
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </header>
      {children}
    </dialog>
  );
}
// Tiêu đề trang (H1) nằm ở topbar; PageHeader chỉ còn mô tả ngắn và hành động của trang.
export function PageHeader({ description, children }) {
  if (!description && !children) return null;
  return (
    <div className="page-header">
      {description && <p>{description}</p>}
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}
// Hành động chính của trang (vd. "Thêm bài viết") hiện ở góc phải topbar, cạnh "Xem website".
function TopbarAction({ children }) {
  const [target, setTarget] = useState(null);
  useEffect(() => setTarget(document.getElementById("topbar-actions")), []);
  return target ? createPortal(children, target) : null;
}
// Menu "…" của một dòng: chứa thao tác hiếm/nguy hiểm (Xoá). Escape hoặc bấm ngoài để đóng.
function RowMenu({ label, onDelete }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const menuId = useId();
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);
  return (
    <div className="row-menu" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Thao tác khác cho ${label}`}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="more" weight={3} />
      </button>
      {open && (
        <div className="row-menu-list" id={menuId}>
          <button
            type="button"
            className="is-danger"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Icon name="trash" size={18} />
            Xóa
          </button>
        </div>
      )}
    </div>
  );
}
export function StatusPill({ status }) {
  const tone = ["Live", "Published", "Active"].includes(status)
    ? "green"
    : ["Pre-order", "Scheduled", "Draft", "Pending"].includes(status)
      ? "amber"
      : "neutral";
  return (
    <span className={`badge ${tone}`}>
      {optionLabels[status] || status}
    </span>
  );
}
function LocalNotice() {
  return (
    <div className="notice amber">
      <Icon name="info" />
      <div>
        <strong>Chỉ lưu bản nháp trên máy này</strong>
        <p>
          Nội dung ở đây chưa xuất hiện trên website và chưa đồng bộ với người
          quản lý khác.
        </p>
      </div>
    </div>
  );
}
function GuideSteps() {
  return (
    <ol className="guide-steps">
      {[
        ["Chọn mục cần quản lý", "Tìm công việc của bạn trong menu bên trái."],
        [
          "Thêm hoặc chỉnh sửa",
          "Điền thông tin theo hướng dẫn bên dưới mỗi ô.",
        ],
        [
          "Lưu và kiểm tra",
          "Chờ thông báo đã lưu, rồi mở website để kiểm tra.",
        ],
      ].map(([title, text], i) => (
        <li key={title}>
          <span>{i + 1}</span>
          <div>
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
function Brand({ light = false }) {
  return (
    <div className={`brand ${light ? "light" : ""}`}>
      <span className="brand-mark">
        lah<span>.</span>
      </span>
      {light && (
        <div>
          Không gian
          <br />
          <strong>quản lý</strong>
        </div>
      )}
    </div>
  );
}

// Đếm đơn "Cần kiểm tra" cho nav. Lỗi tải hoặc 0 thì không hiện gì (không giả số 0).
function useNeedsReviewCount(activePage) {
  const [count, setCount] = useState(null);
  useEffect(() => {
    let active = true;
    ordersApi.listOrders({ status: "NEEDS_REVIEW" }).then((result) => {
      if (!active) return;
      setCount(result.ok && result.items.length ? `${result.items.length}${result.hasMore ? "+" : ""}` : null);
    });
    return () => {
      active = false;
    };
  }, [activePage]);
  return count;
}

function AccountMenu({ user, onNavigate, onLogout }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const buttonRef = useRef(null);
  const menuId = useId();
  const email = user?.email || "Quản trị viên";
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event) => {
      if (!wrapRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);
  return (
    <div className="account" ref={wrapRef}>
      <button
        ref={buttonRef}
        type="button"
        className="account-button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="account-initial" aria-hidden="true">
          {email.charAt(0).toUpperCase()}
        </span>
        <Icon name="chevronDown" size={16} />
        <span className="sr-only">Tài khoản</span>
      </button>
      {open && (
        <div className="account-menu" id={menuId}>
          <p>
            <span>Đăng nhập với</span>
            <strong>{email}</strong>
          </p>
          <a
            href={pageHref("settings")}
            onClick={(event) => {
              setOpen(false);
              onNavigate(event, pageHref("settings"));
            }}
          >
            <Icon name="help" size={18} />
            Hướng dẫn
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <Icon name="logout" size={18} />
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}

export function AppShell({ activePage, onNavigate, onLogout, user, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const needsReview = useNeedsReviewCount(activePage);
  useEffect(() => {
    setMobileOpen(false);
    document.title = `${pages[activePage]?.title || "Quản lý"} · LAH`;
  }, [activePage]);
  const links = (close) => (
    <>
      <a
        className="brand-link"
        href="/admin"
        onClick={(e) => {
          onNavigate(e, "/admin");
          close?.();
        }}
        aria-label="LAH — Tổng quan"
      >
        <Brand />
      </a>
      <nav aria-label="Điều hướng quản lý">
        {navigation.map((group) => (
          <div className="nav-group" key={group.label || group.items[0]}>
            {group.label && <p>{group.label}</p>}
            {group.items.map((key) => (
              <a
                key={key}
                href={pageHref(key)}
                className={`nav-link ${activePage === key ? "active" : ""}`}
                aria-current={activePage === key ? "page" : undefined}
                onClick={(e) => {
                  onNavigate(e, pageHref(key));
                  close?.();
                }}
              >
                <Icon name={pages[key].icon} />
                <span>{pages[key].title}</span>
                {key === "orders" && needsReview && (
                  <span className="nav-count">
                    {needsReview}
                    <span className="sr-only"> đơn cần kiểm tra</span>
                  </span>
                )}
              </a>
            ))}
          </div>
        ))}
      </nav>
    </>
  );
  return (
    <div className="admin-shell">
      <a className="skip-link" href="#main-content">
        Chuyển đến nội dung
      </a>
      <aside className="sidebar">{links()}</aside>
      {mobileOpen && (
        <Modal
          title="Điều hướng"
          className="mobile-menu"
          onClose={() => setMobileOpen(false)}
        >
          {links(() => setMobileOpen(false))}
        </Modal>
      )}
      <div className="main-shell">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-toggle"
            aria-label="Mở menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Icon name="menu" />
          </button>
          <h1 className="topbar-title" tabIndex={-1}>
            {pages[activePage]?.title}
          </h1>
          <div className="topbar-right">
            <div className="topbar-actions" id="topbar-actions" />
            <a
              className="website-link"
              href={publicSite}
              target="_blank"
              rel="noreferrer"
            >
              <span className="website-link-label">Xem website</span>
              <Icon name="external" size={16} />
              <span className="sr-only"> (tab mới)</span>
            </a>
            <AccountMenu user={user} onNavigate={onNavigate} onLogout={onLogout} />
          </div>
        </header>
        <main id="main-content" className="workspace" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
export function LoginPage({ onLogin }) {
  const [values, setValues] = useState({ email: "", password: "" });
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await onLogin(values);
      if (!result.ok)
        setError(result.message || "Chưa thể đăng nhập. Vui lòng thử lại.");
    } catch {
      setError("Không thể kết nối. Kiểm tra mạng và thử lại.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="login-page">
      <div className="login-card">
        <Brand />
        <h1>Đăng nhập quản lý</h1>
        <p className="muted">Dùng tài khoản đã được cấp quyền quản trị.</p>
        <form onSubmit={submit} className="admin-form login-form">
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="username"
              value={values.email}
              onChange={(e) => setValues({ ...values, email: e.target.value })}
              placeholder="Email của bạn"
            />
          </div>
          <div className="field">
            <label htmlFor="login-password">Mật khẩu</label>
            <div className="password-input">
              <input
                id="login-password"
                type={visible ? "text" : "password"}
                required
                autoComplete="current-password"
                value={values.password}
                onChange={(e) => setValues({ ...values, password: e.target.value })}
              />
              <button
                type="button"
                aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                aria-pressed={visible}
                onClick={() => setVisible(!visible)}
              >
                {visible ? "Ẩn" : "Hiện"}
              </button>
            </div>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button primary login-submit" disabled={busy}>
            {busy ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
        <p className="login-help">
          Chưa có tài khoản hoặc quên mật khẩu? Liên hệ người quản lý website.
        </p>
      </div>
      <a href={publicSite} className="login-back">
        Trở về website LAH
      </a>
    </main>
  );
}
// Tổng quan: "Cần xử lý" (lấy từ API đơn hàng/file) + tình trạng từng mục nội dung. Lỗi tải ghi rõ, không hiện 0.
function useAttention() {
  const [state, setState] = useState(null);
  useEffect(() => {
    let active = true;
    Promise.all([
      ordersApi.listOrders({ status: "NEEDS_REVIEW" }),
      ordersApi.listUnmatched(),
      ordersApi.listProductFiles(),
    ]).then(([review, unmatched, files]) => {
      if (active) setState({ review, unmatched, files });
    });
    return () => {
      active = false;
    };
  }, []);
  return state;
}
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1);
export function DashboardPage({ content, loadStates, onNavigate }) {
  const attention = useAttention();
  const link = (key) => ({ href: pageHref(key), onClick: (e) => onNavigate(e, pageHref(key)) });
  const storeReady = loadStates.store?.source === "api";
  const rows = attention
    ? [
        attention.review.ok
          ? { key: "review", count: attention.review.items.length, more: attention.review.hasMore, text: "đơn cần kiểm tra", page: "orders" }
          : { key: "review", failed: "Không tải được số đơn cần kiểm tra.", page: "orders" },
        attention.unmatched.ok
          ? { key: "unmatched", count: attention.unmatched.items.length, text: "giao dịch chưa khớp đơn", page: "orders" }
          : { key: "unmatched", failed: "Không tải được giao dịch chưa khớp.", page: "orders" },
        attention.files.ok && storeReady
          ? {
              key: "pdf",
              count: (content.store || []).filter((p) => p.deliveryType !== "PHYSICAL" && !attention.files.productIds.has(p.id)).length,
              text: "sản phẩm số thiếu file PDF",
              page: "store",
            }
          : loadStates.store?.source === "loading" || !loadStates.store
            ? null
            : { key: "pdf", failed: "Không kiểm tra được file PDF của sản phẩm.", page: "store" },
      ].filter(Boolean)
    : [];
  const visibleRows = rows.filter((row) => row.failed || row.count > 0);
  const summary = (key) => {
    const source = loadStates[key]?.source;
    if (!source || source === "loading") return "Đang tải…";
    if (source === "error") return "Không tải được";
    const items = content[key] || [];
    if (!items.length) return "Chưa có nội dung";
    const counts = items.reduce((acc, item) => ({ ...acc, [item.status]: (acc[item.status] || 0) + 1 }), {});
    return Object.entries(counts)
      .map(([status, n]) => `${n} ${lowerFirst(optionLabels[status] || status || "chưa đặt trạng thái")}`)
      .join(", ");
  };
  return (
    <>
      <PageHeader description="Việc cần xử lý và tình trạng nội dung trên website." />
      <div className="overview-grid">
        <section className="panel overview-panel" aria-labelledby="attention-heading">
          <header className="overview-head">
            <h2 id="attention-heading">Cần xử lý</h2>
          </header>
          {!attention ? (
            <p className="overview-empty muted" role="status">Đang kiểm tra…</p>
          ) : visibleRows.length === 0 ? (
            <p className="overview-empty">Không có việc cần xử lý.</p>
          ) : (
            <ul className="overview-list">
              {visibleRows.map((row) => (
                <li key={row.key}>
                  <a {...link(row.page)} className={row.failed ? "is-failed" : undefined}>
                    {row.failed ? (
                      <span>{row.failed}</span>
                    ) : (
                      <span>
                        <strong className="overview-count">{row.count}{row.more ? "+" : ""}</strong> {row.text}
                      </span>
                    )}
                    <span className="overview-go">
                      {pages[row.page].title}
                      <Icon name="chevron" size={16} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="panel overview-panel" aria-labelledby="modules-heading">
          <header className="overview-head">
            <h2 id="modules-heading">Nội dung website</h2>
          </header>
          <ul className="overview-list">
            {["news", "music", "video", "store"].map((key) => (
              <li key={key}>
                <a {...link(key)}>
                  <span className="overview-module">
                    <Icon name={pages[key].icon} size={18} />
                    <span>
                      <strong>{pages[key].title}</strong>
                      <small className={loadStates[key]?.source === "error" ? "is-failed" : undefined}>{summary(key)}</small>
                    </span>
                  </span>
                  <Icon name="chevron" size={16} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
function EmptyState({ icon = "bag", title, description, children }) {
  return (
    <div className="empty-state">
      <div className="empty-illustration">
        <Icon name={icon} size={36} />
        <span />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}
function ImageThumb({ value, title = "", large = false }) {
  const [failed, setFailed] = useState(false);
  const [privateSrc, setPrivateSrc] = useState("");
  useEffect(() => setFailed(false), [value]);
  useEffect(() => {
    let active = true, objectUrl;
    setPrivateSrc("");
    if (value?.startsWith("/api/media/")) loadPrivateImage(value).then(url => {
      objectUrl = url;
      if (active) setPrivateSrc(url); else URL.revokeObjectURL(url);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [value]);
  const src = value?.startsWith("/api/media/") ? privateSrc : safeLink(value, publicSite);
  return (
    <span className={`image-thumb ${large ? "large" : ""}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          referrerPolicy="no-referrer"
        />
      ) : (
        <Icon name="image" size={large ? 36 : 20} />
      )}
    </span>
  );
}
function Field({ field, pageKey, value, onChange, error, onUpload, prefix = "content" }) {
  const id = `${prefix}-${field.key}`;
  const hint =
    field.key === "status" && pageKey !== "store"
      ? "Bản nháp chỉ dành cho quản trị. Chọn Đã xuất bản để hiện trên website; chuyển lại Bản nháp để ẩn."
      : hints[field.key];
  const props = {
    id,
    name: field.key,
    value: Array.isArray(value)
      ? value.join("\n")
      : field.type === "date"
        ? String(value || "").replaceAll(".", "-")
        : (value ?? ""),
    onChange: (e) =>
      onChange(
        field.key,
        field.type === "date"
          ? e.target.value.replaceAll("-", ".")
          : e.target.value,
      ),
    "aria-required": !!field.required,
    "aria-invalid": !!error,
    "aria-describedby":
      [hint && `${id}-hint`, error && `${id}-error`]
        .filter(Boolean)
        .join(" ") || undefined,
  };
  return (
    <div className={`field ${field.type === "textarea" ? "field-wide" : ""}`}>
      <label htmlFor={id}>
        {fieldLabel(pageKey, field.key)}
        {field.required ? (
          <span className="required-mark" aria-hidden="true">
            {" "}
            *
          </span>
        ) : (
          <span className="optional">Không bắt buộc</span>
        )}
      </label>
      {field.type === "select" ? (
        <select {...props}>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {optionLabels[option] || option}
            </option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea {...props} rows={5} />
      ) : (
        <input
          {...props}
          type={field.type || "text"}
          min={field.type === "number" ? 0 : undefined}
          step={field.type === "number" ? "1" : undefined}
        />
      )}
      {hint && (
        <small id={`${id}-hint`} className="field-hint">
          {hint}
        </small>
      )}
      {field.key === "imageUrl" && onUpload && (
        <label className="button secondary image-upload-button">
          Tải ảnh từ máy
          <input className="image-file-input" type="file" accept="image/png,image/jpeg,image/webp" onChange={e => { const file = e.target.files?.[0]; e.target.value = ""; if (file) onUpload(file); }} />
        </label>
      )}
      {error && (
        <small className="field-error" id={`${id}-error`}>
          {error}
        </small>
      )}
    </div>
  );
}
function Editor({ pageKey, item, followUp, onSaved, onClose, onDirtyChange }) {
  const config = moduleConfigs[pageKey];
  const initial = useMemo(
    () =>
      item ||
      Object.fromEntries(
        config.fields.map((f) => [
          f.key,
          f.type === "select" ? f.options[0] : "",
        ]),
      ),
    [item, config],
  );
  const [draft, setDraft] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(followUp?.message || "");
  const [busy, setBusy] = useState(false);
  // New store product: the PDF is uploaded right away and linked once the product exists.
  const [pendingPdf, setPendingPdf] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [discard, setDiscard] = useState(false);
  const inFlight = useRef(false);
  const summary = useRef(null);
  const local = !getAdminEndpoint(pageKey);
  const dirty = JSON.stringify(initial) !== JSON.stringify(draft) || !!pendingPdf;
  useEffect(() => {
    onDirtyChange(dirty || busy);
    return () => onDirtyChange(false);
  }, [dirty, busy, onDirtyChange]);
  const close = () => {
    if (!busy) {
      if (dirty) setDiscard(true);
      else onClose();
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (inFlight.current) return;
    const nextErrors = validateDraft(config.fields, draft, pageKey);
    setErrors(nextErrors);
    setError("");
    if (Object.keys(nextErrors).length) {
      setTimeout(() => summary.current?.focus(), 0);
      return;
    }
    inFlight.current = true;
    setBusy(true);
    try {
      const result = item
        ? await updateAdminItem(pageKey, item.id, draft)
        : await createAdminItem(pageKey, draft);
      if (result.source === "error") {
        setError(mutationMessage(result));
        setTimeout(() => summary.current?.focus(), 0);
        return;
      }
      if (pageKey === "store" && !item && pendingPdf) {
        const linked = await ordersApi.saveProductFile(result.item.id, { fileName: pendingPdf.fileName, youtubeUrl: null });
        if (!linked.ok) {
          onSaved(result.item, result.source, {
            pendingFileName: pendingPdf.fileName,
            message: `Đã lưu sản phẩm nhưng chưa gắn được file PDF (${linked.message}). Bấm "Gắn file PDF đã tải" bên dưới để thử lại.`,
          });
          return;
        }
      }
      onSaved(result.item, result.source);
    } catch {
      setError(
        "Chưa thể lưu nội dung. Kiểm tra dung lượng trình duyệt hoặc kết nối và thử lại.",
      );
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const upload = async file => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setUploading(true); setError("");
    try {
      const imageUrl = await uploadImage(file);
      setDraft(current => ({ ...current, imageUrl }));
      setErrors(current => { const next = { ...current }; delete next.imageUrl; return next; });
    } catch (err) { setError(err.message); setTimeout(() => summary.current?.focus(), 0); }
    finally { inFlight.current = false; setBusy(false); setUploading(false); }
  };
  // Cột chính: các trường nội dung. Cột phải ("Xuất bản"): trạng thái + ảnh, ≥ 1180px nằm bên phải.
  const asideKeys = ["status", "imageUrl"].filter((key) => config.fields.some((f) => f.key === key));
  const groups =
    pageKey === "store"
      ? [
          { title: "Thông tin cơ bản", keys: ["title", "category", "type", "price"] },
          { title: "Mô tả", keys: ["description"] },
        ]
      : [{ title: "", keys: config.fields.map((f) => f.key).filter((key) => !asideKeys.includes(key) && !(pageKey === "video" && key === "teaserUrl")) }];
  const renderField = (key) => {
    const field = config.fields.find((f) => f.key === key);
    return field ? (
      <Field
        key={key}
        field={field}
        pageKey={pageKey}
        value={draft[key]}
        error={errors[key]}
        onUpload={["news", "music", "video", "store"].includes(pageKey) ? upload : undefined}
        onChange={(name, value) => {
          setDraft((d) => ({ ...d, [name]: value }));
          setErrors((current) => {
            const next = { ...current };
            delete next[name];
            return next;
          });
        }}
      />
    ) : null;
  };
  const busyText = uploading ? `Đang tải ${uploading === "video" ? "video" : "ảnh"}` : "Đang lưu";
  return (
    <>
      <Modal
        title={
          item ? `Chỉnh sửa ${pages[pageKey].singular}` : pages[pageKey].add
        }
        className="editor-modal"
        onClose={close}
        busy={busy}
      >
        <form onSubmit={submit} noValidate>
          <div className="editor-body">
            {local ? (
              <LocalNotice />
            ) : pageKey === "store" ? (
              <div className="notice">
                <Icon name="info" />
                <p>
                  Sản phẩm sẽ hiển thị trên cửa hàng sau khi lưu thành công.
                  Khách thấy cập nhật khi mở lại trang.
                </p>
              </div>
            ) : null}
            {(error || Object.keys(errors).length > 0) && (
              <div
                ref={summary}
                tabIndex={-1}
                className="error-summary"
                role="alert"
              >
                <strong>
                  {error || "Kiểm tra lại thông tin trước khi lưu"}
                </strong>
                {Object.entries(errors).map(([key, text]) => (
                  <a
                    key={key}
                    href={`#content-${key}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(`content-${key}`)?.focus();
                    }}
                  >
                    {fieldLabel(pageKey, key)}: {text}
                  </a>
                ))}
              </div>
            )}
            <div className="editor-layout">
              <div className="editor-main">
                <fieldset disabled={busy} className="editor-fieldset">
                  {groups.map((group) => (
                    <section className="form-section" key={group.title || "fields"}>
                      {group.title && <h3>{group.title}</h3>}
                      <div className="field-grid">{group.keys.map(renderField)}</div>
                    </section>
                  ))}
                </fieldset>
                {pageKey === "store" && item?.deliveryType !== "PHYSICAL" && <StoreDigitalAssetField productId={item?.id} busy={busy}
                  pendingFile={pendingPdf} onPendingChange={setPendingPdf} pendingFileName={followUp?.pendingFileName}
                  onBusyChange={active => { inFlight.current = active; setBusy(active); }} />}
                {pageKey === "video" && <VideoBackgroundField draft={draft} errors={errors} busy={busy}
                  onBusyChange={active => { inFlight.current = active; setBusy(active); setUploading(active ? "video" : false); }}
                  onChange={patch => {
                    setDraft(current => ({ ...current, ...patch }));
                    setErrors(current => { const next = { ...current }; Object.keys(patch).forEach(key => delete next[key]); return next; });
                  }} />}
              </div>
              {asideKeys.length > 0 && (
                <fieldset disabled={busy} className="editor-fieldset editor-aside">
                  {asideKeys.includes("status") && (
                    <section className="form-section">
                      <h3>Xuất bản</h3>
                      {renderField("status")}
                    </section>
                  )}
                  {asideKeys.includes("imageUrl") && (
                    <section className="form-section">
                      <h3>Ảnh</h3>
                      {renderField("imageUrl")}
                      {draft.imageUrl && (
                        <div className="image-preview">
                          <ImageThumb large value={draft.imageUrl} title="Ảnh xem trước" />
                        </div>
                      )}
                    </section>
                  )}
                </fieldset>
              )}
            </div>
          </div>
          <footer className="editor-footer">
            <span className="save-hint">
              <span className={`status-dot ${dirty ? "unsaved" : ""}`} aria-hidden="true" />
              {busy
                ? `${busyText}, vui lòng chờ…`
                : dirty
                  ? "Có thay đổi chưa lưu"
                  : "Chưa có thay đổi"}
            </span>
            <div>
              <button
                type="button"
                className="button secondary"
                disabled={busy}
                onClick={close}
              >
                Hủy
              </button>
              <button type="submit" className="button primary" disabled={busy}>
                {busy
                  ? `${busyText}…`
                  : local
                    ? "Lưu bản nháp trên máy"
                    : "Lưu thay đổi"}
              </button>
            </div>
          </footer>
        </form>
      </Modal>
      {discard && (
        <Modal
          title="Bỏ thay đổi chưa lưu?"
          className="confirm-modal"
          onClose={() => setDiscard(false)}
        >
          <div className="confirm-body">
            <p>Nội dung bạn vừa nhập sẽ không được lưu.</p>
          </div>
          <footer className="dialog-actions">
            <button
              className="button secondary"
              onClick={() => setDiscard(false)}
              autoFocus
            >
              Tiếp tục chỉnh sửa
            </button>
            <button className="button danger" onClick={onClose}>
              Bỏ thay đổi
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
export function CollectionPage({
  pageKey,
  items,
  setItems,
  loadState,
  onRetry,
  showToast,
  onDirtyChange,
}) {
  const config = moduleConfigs[pageKey];
  const meta = pages[pageKey];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [pdfIds, setPdfIds] = useState(null);
  const inFlight = useRef(false);
  const local = !getAdminEndpoint(pageKey);
  const refreshPdfIds = () => {
    if (pageKey !== "store" || local) return;
    ordersApi.listProductFiles().then((result) => setPdfIds(result.ok ? result.productIds : null));
  };
  useEffect(refreshPdfIds, [pageKey, local]);
  const source = loadState?.source || "loading";
  const ready = local || source === "api";
  const filtered = useMemo(
    () => filterItems(items, query, status, category),
    [items, query, status, category],
  );
  const lastPage = Math.max(1, Math.ceil(filtered.length / 8));
  const currentPage = Math.min(page, lastPage);
  const visible = filtered.slice((currentPage - 1) * 8, currentPage * 8);
  useEffect(() => setPage(1), [query, status, category]);
  const saveItems = (next) => {
    if (local) localStorage.setItem(config.storageKey, JSON.stringify(next));
    setItems(next);
  };
  const saved = (item, resultSource, followUp) => {
    saveItems(
      editor.item
        ? items.map((row) => (row.id === item.id ? item : row))
        : [item, ...items],
    );
    // A new product whose PDF could not be linked reopens in edit mode to retry.
    setEditor(followUp ? { item, followUp } : null);
    refreshPdfIds();
    showToast(
      resultSource === "api"
        ? "Đã lưu thay đổi lên hệ thống."
        : "Đã lưu bản nháp trên máy này. Website chưa được cập nhật.",
    );
  };
  const remove = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setDeleteError("");
    try {
      const result = await deleteAdminItem(pageKey, deleting.id);
      if (result.source === "error") {
        setDeleteError(mutationMessage(result, "delete"));
        return;
      }
      saveItems(items.filter((item) => item.id !== deleting.id));
      setDeleting(null);
      showToast(
        result.source === "api"
          ? "Đã xóa nội dung trên hệ thống."
          : "Đã xóa bản nháp trên máy này.",
      );
    } catch {
      setDeleteError("Chưa thể xóa nội dung. Vui lòng thử lại.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const nameOf = (item) => item.title || item.headline || item.email || item.tourName || "nội dung này";
  const openEditor = (item) => setEditor({ item });
  const addButton = config.readOnly ? null : (
    <button
      type="button"
      className="button primary"
      disabled={!ready}
      onClick={() => setEditor({ item: null })}
    >
      <Icon name="plus" size={18} />
      <span className="button-label">{meta.add}</span>
    </button>
  );
  const hasThumb = config.fields.some((f) => f.key === "imageUrl");
  const renderCell = (column, item, index) => {
    const value = item[column.key];
    if (column.key === "status") return <StatusPill status={value} />;
    if (column.key === "price")
      return Number(value).toLocaleString("vi-VN", { style: "currency", currency: "VND" });
    if (/image/i.test(column.key)) return <ImageThumb value={value} />;
    if (index === 0) {
      const name = value || "Chưa đặt tên";
      return (
        <div className="list-title">
          {hasThumb && <ImageThumb value={item.imageUrl} />}
          <div>
            {config.readOnly ? (
              <span className="list-name" title={name}>{name}</span>
            ) : (
              <button type="button" className="row-link list-name" title={name} onClick={() => openEditor(item)}>
                {name}
              </button>
            )}
            {pageKey === "store" && (
              <span className="list-sub">
                {item.type}
                {pdfIds && !pdfIds.has(item.id) && item.deliveryType !== "PHYSICAL" && (
                  <span className="badge amber" title="Khách trả tiền xong sẽ không nhận được file tự động">Thiếu PDF</span>
                )}
              </span>
            )}
          </div>
        </div>
      );
    }
    if (column.key.toLowerCase().includes("url"))
      return (
        <span className="cell-ellipsis" title={value}>
          {value || "—"}
        </span>
      );
    if (column.key === "createdAt") return <span title={formatDateTime(value, { seconds: true })}>{formatDateTime(value)}</span>;
    if (column.key === "date" && /^\d{4}\.\d{2}\.\d{2}$/.test(value || ""))
      return value.split(".").reverse().join("/");
    return optionLabels[value] || value || "—";
  };
  const columns =
    pageKey === "store"
      ? config.columns.filter((c) => c.key !== "type")
      : config.columns;
  const statusField = config.fields.find((f) => f.key === "status");
  return (
    <>
      {addButton && <TopbarAction>{addButton}</TopbarAction>}
      <PageHeader description={meta.description} />
      {local && <LocalNotice />}
      <div className="list-toolbar">
        <div className="search-box">
          <Icon name="search" />
          <label className="sr-only" htmlFor="content-search">
            Tìm kiếm {meta.title.toLowerCase()}
          </label>
          <input
            id="content-search"
            type="search"
            placeholder={`Tìm ${meta.singular}…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!ready}
          />
        </div>
        {statusField && (
          <label className="status-filter">
            <span className="sr-only">Lọc trạng thái</span>
            <select value={status} onChange={(e) => setStatus(e.target.value)} disabled={!ready}>
              <option value="all">Tất cả trạng thái</option>
              {statusField.options.map((s) => (
                <option key={s} value={s}>
                  {optionLabels[s] || s}
                </option>
              ))}
            </select>
          </label>
        )}
        {pageKey === "store" && (
          <label className="status-filter">
            <span className="sr-only">Lọc danh mục</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} disabled={!ready}>
              {[
                ["all", "Tất cả danh mục"],
                ["MUSIC", "Âm nhạc"],
                ["MERCH", "Vật phẩm"],
              ].map(([key, text]) => (
                <option key={key} value={key}>
                  {text}
                  {ready ? ` (${key === "all" ? items.length : items.filter((i) => i.category === key).length})` : ""}
                </option>
              ))}
            </select>
          </label>
        )}
        {!local && (
          <button
            type="button"
            className={`button secondary list-refresh${source === "loading" ? " is-loading" : ""}`}
            disabled={source === "loading"}
            onClick={onRetry}
          >
            <Icon name="refresh" size={18} />
            Tải lại
          </button>
        )}
      </div>
      <section
        className="panel list-panel"
        aria-label={`Danh sách ${meta.title.toLowerCase()}`}
        aria-busy={source === "loading" && !local}
      >
        {source === "loading" && !local ? (
          <div className="loading-state" role="status">
            <span className="spinner" />
            <p>Đang tải {meta.title.toLowerCase()}…</p>
          </div>
        ) : source === "error" && !local ? (
          <div role="alert">
            <EmptyState
              icon="info"
              title="Chưa tải được nội dung"
              description={`${loadState?.message || "Kiểm tra kết nối rồi thử lại."} Nội dung đã lưu trên hệ thống không bị thay đổi.`}
            >
              <button type="button" className="button secondary" onClick={onRetry}>
                <Icon name="refresh" />
                Thử lại
              </button>
            </EmptyState>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={meta.icon}
            title={
              items.length
                ? "Không tìm thấy nội dung phù hợp"
                : `Chưa có ${meta.singular}`
            }
            description={
              items.length
                ? "Thử từ khóa khác hoặc xóa bộ lọc để xem tất cả."
                : local
                  ? "Bạn có thể chuẩn bị nội dung tại đây. Các bản nháp chưa được đưa lên website."
                  : config.readOnly ? "Đăng ký từ website sẽ xuất hiện tại đây." : `Bắt đầu bằng cách thêm ${meta.singular} đầu tiên của bạn.`
            }
          >
            {items.length ? (
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setCategory("all");
                }}
              >
                Xóa bộ lọc
              </button>
            ) : (
              addButton
            )}
          </EmptyState>
        ) : (
          <>
            <table className="list-table">
              <caption className="sr-only">Danh sách {meta.title}</caption>
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} scope="col" className={`c-${c.key}${c.key === "price" ? " num" : ""}`}>
                      {fieldLabel(pageKey, c.key)}
                    </th>
                  ))}
                  {!config.readOnly && (
                    <th scope="col">
                      <span className="sr-only">Thao tác</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className={config.readOnly ? undefined : "is-clickable"}
                    onClick={config.readOnly ? undefined : (event) => {
                      if (!event.target.closest("button, a, input, select, label")) openEditor(item);
                    }}
                  >
                    {columns.map((c, i) => (
                      <td
                        key={c.key}
                        data-label={fieldLabel(pageKey, c.key)}
                        className={`c-${c.key}${i === 0 ? " c-main" : ""}${c.key === "price" ? " num" : ""}`}
                      >
                        {renderCell(c, item, i)}
                      </td>
                    ))}
                    {!config.readOnly && (
                      <td className="list-actions">
                        <button
                          type="button"
                          className="button secondary small-button"
                          onClick={() => openEditor(item)}
                          aria-label={`Sửa ${nameOf(item)}`}
                        >
                          Sửa
                        </button>
                        <RowMenu
                          label={nameOf(item)}
                          onDelete={() => {
                            setDeleteError("");
                            setDeleting(item);
                          }}
                        />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            <footer className="list-pager">
              <span>
                {lastPage > 1
                  ? `${(currentPage - 1) * 8 + 1}–${Math.min(currentPage * 8, filtered.length)} trong ${filtered.length}`
                  : `${filtered.length} ${meta.singular}`}
              </span>
              {lastPage > 1 && (
                <div>
                  <button
                    type="button"
                    className="button secondary small-button"
                    disabled={currentPage === 1}
                    onClick={() => setPage(currentPage - 1)}
                  >
                    Trước
                  </button>
                  <span>
                    Trang {currentPage} / {lastPage}
                  </span>
                  <button
                    type="button"
                    className="button secondary small-button"
                    disabled={currentPage === lastPage}
                    onClick={() => setPage(currentPage + 1)}
                  >
                    Sau
                  </button>
                </div>
              )}
            </footer>
          </>
        )}
      </section>
      {pageKey === "store" && (
        <p className="list-note muted">
          Sau khi lưu, mở cửa hàng và tải lại trang để xem nội dung mới nhất.{" "}
          <a href={`${publicSite}/store`} target="_blank" rel="noreferrer">
            Mở cửa hàng <span className="sr-only">(tab mới)</span>↗
          </a>
        </p>
      )}
      {editor && (
        <Editor
          key={editor.item?.id || "new"}
          pageKey={pageKey}
          item={editor.item}
          followUp={editor.followUp}
          onSaved={saved}
          onClose={() => { setEditor(null); refreshPdfIds(); }}
          onDirtyChange={onDirtyChange}
        />
      )}
      {deleting && (
        <Modal
          title={`Xóa ${meta.singular}?`}
          className="confirm-modal"
          busy={busy}
          onClose={() => setDeleting(null)}
        >
          <div className="confirm-body">
            <span className="icon-tile danger-tile">
              <Icon name="trash" />
            </span>
            <p>
              Bạn sắp xóa{" "}
              <strong>
                {deleting.title ||
                  deleting.headline ||
                  deleting.email ||
                  deleting.tourName ||
                  "nội dung này"}
              </strong>
              .
            </p>
            <p>
              {local
                ? "Bản nháp sẽ bị xóa khỏi máy này."
                : "Nội dung sẽ bị xóa khỏi hệ thống."}{" "}
              Thao tác này không thể hoàn tác.
            </p>
            {deleteError && (
              <p role="alert" className="form-error">
                {deleteError}
              </p>
            )}
          </div>
          <footer className="dialog-actions">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => setDeleting(null)}
              autoFocus
            >
              Giữ lại
            </button>
            <button className="button danger" disabled={busy} onClick={remove}>
              {busy ? "Đang xóa…" : "Xóa nội dung"}
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
const profileFields = [
  { key: "publicName", required: true },
  { key: "location" },
  { key: "genreTags" },
  { key: "contact" },
  { key: "biography", type: "textarea" },
];
export function ProfilePage({ showToast, onDirtyChange }) {
  const [saved, setSaved] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("lah-admin-profile"));
      return stored && !Array.isArray(stored) && typeof stored === "object"
        ? stored
        : {};
    } catch {
      return {};
    }
  });
  const [draft, setDraft] = useState(saved);
  const [errors, setErrors] = useState({});
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);
  const submit = (e) => {
    e.preventDefault();
    const validation = validateDraft(profileFields, draft, "profile");
    setErrors(validation);
    if (Object.keys(validation).length) {
      document.getElementById("profile-publicName")?.focus();
      return;
    }
    try {
      localStorage.setItem("lah-admin-profile", JSON.stringify(draft));
      setSaved(draft);
      showToast("Đã lưu hồ sơ trên máy này. Website chưa được cập nhật.");
    } catch {
      showToast(
        "Không thể lưu bản nháp. Kiểm tra dung lượng trình duyệt và thử lại.",
      );
    }
  };
  return (
    <>
      <PageHeader
        title={pages.profile.title}
        description={pages.profile.description}
      />
      <LocalNotice />
      <div className="profile-layout">
        <form className="panel profile-form" onSubmit={submit} noValidate>
          <header className="panel-header">
            <div>
              <h2>Thông tin nghệ sĩ</h2>
              <p>Giữ câu chuyện và thông tin liên hệ luôn rõ ràng.</p>
            </div>
          </header>
          <div className="field-grid">
            {profileFields.map((field) => (
              <Field
                key={field.key}
                prefix="profile"
                field={field}
                pageKey="profile"
                value={draft[field.key]}
                error={errors[field.key]}
                onChange={(key, value) => setDraft({ ...draft, [key]: value })}
              />
            ))}
          </div>
          <footer className="editor-footer">
            <span className="save-hint">
              {dirty ? "Có thay đổi chưa lưu" : "Không có thay đổi mới"}
            </span>
            <div>
              <button
                className="button secondary"
                type="button"
                disabled={!dirty}
                onClick={() => {
                  if (window.confirm("Bỏ các thay đổi chưa lưu của hồ sơ?")) {
                    setDraft(saved);
                    setErrors({});
                  }
                }}
              >
                Hủy thay đổi
              </button>
              <button className="button primary" disabled={!dirty}>
                Lưu bản nháp trên máy
              </button>
            </div>
          </footer>
        </form>
        <aside className="guide-panel">
          <span className="icon-tile">
            <Icon name="user" />
          </span>
          <h2>Một hồ sơ dễ đọc</h2>
          <p>
            Giới thiệu ngắn gọn nghệ sĩ là ai, màu sắc âm nhạc và những hoạt
            động nổi bật.
          </p>
          <p>
            Chia tiểu sử thành các đoạn ngắn. Kiểm tra thông tin liên hệ trước
            khi chia sẻ.
          </p>
          <div className="guide-note">
            <Icon name="info" />
            <p>
              Đây là hồ sơ nghệ sĩ, không thay đổi tài khoản đăng nhập của bạn.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
export function SettingsPage({ user, onLogout }) {
  return (
    <>
      <PageHeader description={pages.settings.description} />
      <div className="guide-page">
        <section className="panel guide-account" aria-labelledby="account-heading">
          <h2 id="account-heading">Tài khoản</h2>
          <p>
            Đăng nhập với <strong>{user?.email || "tài khoản quản trị đã xác minh"}</strong>{" "}
            <span className="badge green">Quản trị viên</span>
          </p>
          <p className="muted">
            Để đổi mật khẩu hoặc cấp quyền cho người khác, liên hệ người quản lý tài khoản website.
          </p>
          <button type="button" className="button secondary" onClick={onLogout}>
            <Icon name="logout" size={18} />
            Đăng xuất khỏi thiết bị này
          </button>
        </section>
        <section aria-labelledby="steps-heading">
          <h2 id="steps-heading">Bắt đầu nhanh</h2>
          <GuideSteps />
        </section>
        <section className="faq-list" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Câu hỏi thường gặp</h2>
          {[
            [
              "Làm sao biết nội dung đã được lưu?",
              "Chờ thông báo Đã lưu thay đổi lên hệ thống. Nếu có thông báo lỗi, nội dung đã nhập vẫn được giữ để bạn sửa và thử lại.",
            ],
            [
              "Lưu sản phẩm xong thì khách mua được chưa?",
              "Sản phẩm hiện trên cửa hàng ngay sau khi lưu. Khách thanh toán bằng chuyển khoản QR; khi hệ thống xác nhận đã nhận tiền, khách nhận email có link tải PDF. Theo dõi đơn ở mục Đơn hàng. Sản phẩm số cần có file PDF (danh sách sẽ báo Thiếu PDF).",
            ],
            [
              "Vì sao nội dung trên website chưa thay đổi?",
              "Kiểm tra trạng thái đã là Đã xuất bản (bản nháp không hiện trên website), rồi mở website và tải lại trang.",
            ],
            [
              "Làm gì khi không tải được nội dung?",
              "Bấm Tải lại. Thông báo lỗi cho biết lý do (mất mạng, máy chủ chậm hoặc lỗi, hết phiên đăng nhập). Nếu vẫn lỗi, liên hệ người phụ trách website. Nội dung đã lưu không bị mất.",
            ],
          ].map(([title, text]) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{text}</p>
            </details>
          ))}
        </section>
      </div>
    </>
  );
}
