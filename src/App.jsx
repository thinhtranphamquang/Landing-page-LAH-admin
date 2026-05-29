import React, { useEffect, useMemo, useState } from "react";
import { dashboardCards, defaultCredentials, moduleConfigs, navItems, recentActivity } from "./data/adminData";

const AUTH_STORAGE_KEY = "lah-admin-authenticated";

function getRoute() {
  if (typeof window === "undefined") {
    return "/admin/login";
  }

  const pathname = window.location.pathname.replace(/\/+$/, "") || "/admin";
  return pathname === "/" ? "/admin" : pathname;
}

function getPageFromRoute(route) {
  if (route === "/admin/login") return "login";
  if (route === "/admin/music") return "music";
  if (route === "/admin/news") return "news";
  if (route === "/admin/video") return "video";
  if (route === "/admin/store") return "store";
  if (route === "/admin/tour") return "tour";
  return "dashboard";
}

function spacedTitle(text) {
  return text.toUpperCase().split("").join(" ");
}

function formatDateForInput(value) {
  return value ? value.replaceAll(".", "-") : "";
}

function formatDateForStorage(value) {
  return value ? value.replaceAll("-", ".") : "";
}

function createEmptyItem(fields) {
  return fields.reduce((item, field) => {
    item[field.key] = field.type === "select" ? field.options[0] : "";
    return item;
  }, {});
}

function readItems(config) {
  try {
    const stored = window.localStorage.getItem(config.storageKey);
    const parsed = stored ? JSON.parse(stored) : null;
    return Array.isArray(parsed) ? parsed : config.initialItems;
  } catch {
    return config.initialItems;
  }
}

function writeItems(config, items) {
  window.localStorage.setItem(config.storageKey, JSON.stringify(items));
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className="toast" role="status">
      <span>{toast}</span>
      <button type="button" aria-label="Dismiss notification" onClick={onDismiss}>
        X
      </button>
    </div>
  );
}

function ConfirmDialog({ pendingDelete, onCancel, onConfirm }) {
  if (!pendingDelete) return null;

  return (
    <div className="dialog-layer" role="presentation">
      <div className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-delete-title">
        <p className="section-index">Confirm delete</p>
        <h2 id="confirm-delete-title">Delete this item?</h2>
        <p>
          This will permanently remove <strong>{pendingDelete.label}</strong> from the admin list.
        </p>
        <div className="dialog-actions">
          <button type="button" className="ghost-button" onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className="danger-button" onClick={onConfirm}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (values.email.trim() !== defaultCredentials.email || values.password !== defaultCredentials.password) {
      setError("Invalid admin credentials.");
      return;
    }
    setError("");
    onLogin();
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <span>LAH</span>
          <p>Admin Console</p>
        </div>
        <form className="admin-form" onSubmit={handleSubmit}>
          <header>
            <p className="section-index">Protected access</p>
            <h1>A D M I N&nbsp;&nbsp;L O G I N</h1>
          </header>
          <label>
            <span>Email</span>
            <input
              type="email"
              value={values.email}
              onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
              placeholder={defaultCredentials.email}
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={values.password}
              onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
              placeholder="lah-admin"
              required
            />
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit" className="primary-button">
            Enter Admin
          </button>
        </form>
      </section>
    </main>
  );
}

function AppShell({ activePage, onNavigate, onLogout, children }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin" onClick={(event) => onNavigate(event, "/admin")}>
          <span>LAH</span>
          <small>ADMIN PANEL</small>
        </a>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <a
              key={item.id}
              className={activePage === item.id ? "is-active" : ""}
              href={item.href}
              onClick={(event) => onNavigate(event, item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="admin-sidebar-note">
          <span>Signed in</span>
          <strong>LAH Content Team</strong>
          <button type="button" className="text-button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-workspace">{children}</div>
    </div>
  );
}

function PageHeader({ title, eyebrow, children }) {
  return (
    <header className="admin-topbar">
      <div>
        <p className="section-index">{eyebrow}</p>
        <h1>{spacedTitle(title)}</h1>
      </div>
      {children ? <div className="admin-actions">{children}</div> : null}
    </header>
  );
}

function DashboardPage({ dataSummary }) {
  return (
    <>
      <PageHeader title="Dashboard" eyebrow="LAH Official Operations">
        <a className="ghost-link" href="/admin/store">
          Store
        </a>
        <a className="primary-link" href="/admin/news">
          News
        </a>
      </PageHeader>

      <main className="admin-page">
        <section className="metrics-grid" aria-label="Admin metrics">
          {dashboardCards.map((item) => (
            <article className="metric-card" key={item.label}>
              <p>{item.label}</p>
              <strong>{item.value}</strong>
              <span>{item.note}</span>
            </article>
          ))}
        </section>

        <section className="overview-grid">
          <article className="admin-panel feature-panel">
            <div>
              <p className="section-index">System state</p>
              <h2>Content ready for publishing</h2>
              <p>
                Music, news, video, store, and tour content now share one admin structure with protected
                access, local persistence, edit flows, delete confirmation, and feedback after every action.
              </p>
            </div>
            <div className="campaign-meter" aria-label="Admin readiness">
              <strong>92%</strong>
              <small>Ready</small>
            </div>
          </article>

          <article className="admin-panel">
            <header className="panel-header">
              <div>
                <p className="section-index">Modules</p>
                <h2>Live content counts</h2>
              </div>
            </header>
            <div className="module-counts">
              {Object.entries(dataSummary).map(([key, count]) => (
                <div className="activity-item" key={key}>
                  <strong>{moduleConfigs[key].title}</strong>
                  <em>{count} items</em>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="admin-panel">
          <header className="panel-header">
            <div>
              <p className="section-index">Recent activity</p>
              <h2>Publishing queue</h2>
            </div>
          </header>
          <div className="activity-list">
            {recentActivity.map((item) => (
              <div className="activity-item" key={item.title}>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.area}</span>
                </div>
                <em>{item.status}</em>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}

function DataTable({ config, items, onEdit, onDelete }) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            {config.columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              {config.columns.map((column) => (
                <td key={column.key}>{item[column.key]}</td>
              ))}
              <td>
                <div className="row-actions">
                  <button type="button" className="text-button" onClick={() => onEdit(item)}>
                    Edit
                  </button>
                  <button type="button" className="danger-text-button" onClick={() => onDelete(item)}>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FieldControl({ field, value, onChange }) {
  const normalizedValue = field.type === "date" ? formatDateForInput(value) : value ?? "";

  if (field.type === "select") {
    return (
      <select value={normalizedValue} onChange={(event) => onChange(field.key, event.target.value)} required={field.required}>
        {field.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "textarea") {
    return (
      <textarea
        rows="5"
        value={normalizedValue}
        onChange={(event) => onChange(field.key, event.target.value)}
        required={field.required}
      />
    );
  }

  return (
    <input
      type={field.type || "text"}
      value={normalizedValue}
      onChange={(event) =>
        onChange(field.key, field.type === "date" ? formatDateForStorage(event.target.value) : event.target.value)
      }
      required={field.required}
      step={field.type === "number" ? "0.01" : undefined}
    />
  );
}

function ContentForm({ config, draft, mode, onChange, onSubmit, onCancel }) {
  return (
    <aside className="editor-panel">
      <p className="section-index">{mode === "edit" ? "Edit item" : "Create item"}</p>
      <h2>{mode === "edit" ? "Edit content" : config.addLabel}</h2>
      <form className="admin-form" onSubmit={onSubmit}>
        {config.fields.map((field) => (
          <label key={field.key}>
            <span>{field.label}</span>
            <FieldControl field={field} value={draft[field.key]} onChange={onChange} />
          </label>
        ))}
        <div className="form-actions">
          <button type="submit" className="primary-button">
            {mode === "edit" ? "Save Changes" : "Create"}
          </button>
          <button type="button" className="ghost-button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </aside>
  );
}

function ManagePage({ pageKey, items, setItems, showToast }) {
  const config = moduleConfigs[pageKey];
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [mode, setMode] = useState("add");
  const [draft, setDraft] = useState(() => createEmptyItem(config.fields));
  const [pendingDelete, setPendingDelete] = useState(null);

  const openAddForm = () => {
    setMode("add");
    setDraft(createEmptyItem(config.fields));
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    setMode("edit");
    setDraft(item);
    setIsFormOpen(true);
  };

  const handleDraftChange = (key, value) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const persistItems = (nextItems, message) => {
    setItems(nextItems);
    writeItems(config, nextItems);
    showToast(message);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (mode === "edit") {
      persistItems(
        items.map((item) => (item.id === draft.id ? draft : item)),
        `${config.title} item updated successfully.`,
      );
    } else {
      persistItems([{ ...draft, id: `${pageKey}-${Date.now()}` }, ...items], `${config.title} item added successfully.`);
    }
    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    persistItems(
      items.filter((item) => item.id !== pendingDelete.id),
      `${config.title} item deleted successfully.`,
    );
    setPendingDelete(null);
  };

  return (
    <>
      <PageHeader title={config.title} eyebrow={config.eyebrow}>
        <button type="button" className="primary-button" onClick={openAddForm}>
          {config.addLabel}
        </button>
      </PageHeader>

      <main className="admin-page">
        <section className="admin-panel page-intro-panel">
          <div>
            <p className="section-index">List view</p>
            <h2>{config.title}</h2>
            <p>{config.description}</p>
          </div>
          <div className="filter-row" aria-label="Content filters">
            <button type="button" className="filter-pill is-active">
              All
            </button>
            <button type="button" className="filter-pill">
              Draft
            </button>
            <button type="button" className="filter-pill">
              Published
            </button>
          </div>
        </section>

        <section className={`manage-grid${isFormOpen ? "" : " is-table-only"}`}>
          <article className="admin-panel table-panel">
            <DataTable
              config={config}
              items={items}
              onEdit={openEditForm}
              onDelete={(item) => setPendingDelete({ id: item.id, label: item.title || item.tourName })}
            />
          </article>
          {isFormOpen ? (
            <ContentForm
              config={config}
              draft={draft}
              mode={mode}
              onChange={handleDraftChange}
              onSubmit={handleSubmit}
              onCancel={() => setIsFormOpen(false)}
            />
          ) : null}
        </section>
      </main>

      <ConfirmDialog pendingDelete={pendingDelete} onCancel={() => setPendingDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const [toast, setToast] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(() => window.localStorage.getItem(AUTH_STORAGE_KEY) === "true");
  const [content, setContent] = useState(() =>
    Object.fromEntries(Object.entries(moduleConfigs).map(([key, config]) => [key, readItems(config)])),
  );

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (!isAuthenticated && route !== "/admin/login") {
      window.history.replaceState({}, "", "/admin/login");
      setRoute("/admin/login");
    }
  }, [isAuthenticated, route]);

  const activePage = useMemo(() => getPageFromRoute(route), [route]);

  const handleNavigate = (event, href) => {
    event.preventDefault();
    window.history.pushState({}, "", href);
    setRoute(href);
  };

  const handleLogin = () => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
    setIsAuthenticated(true);
    window.history.replaceState({}, "", "/admin");
    setRoute("/admin");
    setToast("Admin login successful.");
  };

  const handleLogout = () => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    setIsAuthenticated(false);
    window.history.replaceState({}, "", "/admin/login");
    setRoute("/admin/login");
  };

  const updateModuleItems = (pageKey, nextItems) => {
    setContent((current) => ({ ...current, [pageKey]: nextItems }));
  };

  if (!isAuthenticated || activePage === "login") {
    return (
      <>
        <LoginPage onLogin={handleLogin} />
        <Toast toast={toast} onDismiss={() => setToast("")} />
      </>
    );
  }

  const page =
    activePage === "dashboard" ? (
      <DashboardPage dataSummary={Object.fromEntries(Object.entries(content).map(([key, items]) => [key, items.length]))} />
    ) : (
      <ManagePage
        pageKey={activePage}
        items={content[activePage]}
        setItems={(nextItems) => updateModuleItems(activePage, nextItems)}
        showToast={setToast}
      />
    );

  return (
    <>
      <AppShell activePage={activePage} onNavigate={handleNavigate} onLogout={handleLogout}>
        {page}
      </AppShell>
      <Toast toast={toast} onDismiss={() => setToast("")} />
    </>
  );
}
