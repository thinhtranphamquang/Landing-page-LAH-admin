import React, { useEffect, useMemo, useState } from "react";
import {
  dashboardCards,
  defaultCredentials,
  moduleConfigs,
  navItems,
  recentActivity,
  storeOrders,
  storeReport,
} from "./data/adminData";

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

      <div className="admin-main">
        <header className="admin-global-topbar">
          <div className="search-control">
            <span aria-hidden="true">Search</span>
            <input type="search" placeholder="Search content..." />
          </div>
          <div className="topbar-user">
            <button type="button" aria-label="Notifications">
              !
            </button>
            <button type="button" aria-label="Help">
              ?
            </button>
            <div>
              <strong>Admin User</strong>
              <small>Super Admin</small>
            </div>
            <span className="avatar-mark">LA</span>
          </div>
        </header>
        <div className="admin-workspace">{children}</div>
      </div>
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

function StatusPill({ status }) {
  return <span className={`status-pill is-${status.toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}

function StoreProductImage({ item }) {
  if (item.imageUrl) {
    return <img src={item.imageUrl} alt={`${item.title} ${item.type}`} loading="lazy" />;
  }

  return (
    <div className="product-placeholder" aria-label={`${item.title} ${item.type}`}>
      <span>{item.category}</span>
      <strong>{item.title.slice(0, 2).toUpperCase()}</strong>
    </div>
  );
}

function StoreProductCard({ item, onEdit, onDelete }) {
  const price = Number(item.price || 0);

  return (
    <article className="store-product-card">
      <div className="store-product-media">
        <StoreProductImage item={item} />
        <span className="store-category-badge">{item.category}</span>
      </div>
      <div className="store-product-body">
        <div className="store-product-heading">
          <div>
            <h3>{item.title}</h3>
            <p>{item.type}</p>
          </div>
          <strong>${price.toFixed(2)}</strong>
        </div>
        <div className="store-product-meta">
          <span>{item.stock === "Unlimited" ? "Unlimited" : `In Stock: ${item.stock}`}</span>
          <StatusPill status={item.status} />
        </div>
        <div className="store-product-actions">
          <button type="button" className="icon-action" onClick={() => onEdit(item)}>
            Edit
          </button>
          <button type="button" className="icon-action is-danger" onClick={() => onDelete(item)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

function StoreReports({ products }) {
  const totalValue = products.reduce((total, item) => {
    const stock = item.stock === "Unlimited" ? 100 : Number(item.stock || 0);
    return total + Number(item.price || 0) * stock;
  }, 0);

  return (
    <section className="store-report-grid">
      <article className="store-total-card">
        <p className="section-index">Total Value</p>
        <h2>${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</h2>
        <span>Inventory estimate</span>
      </article>
      <article className="admin-panel report-panel">
        <header className="panel-header">
          <div>
            <p className="section-index">Sales Report</p>
            <h2>Store Signals</h2>
          </div>
        </header>
        <div className="report-bars">
          {storeReport.map((item) => (
            <div className="report-row" key={item.label}>
              <div>
                <strong>{item.label}</strong>
                <span>{item.amount}</span>
              </div>
              <div className="report-track">
                <span style={{ width: `${item.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}

function RecentOrdersTable() {
  return (
    <section className="admin-panel recent-orders-panel">
      <header className="panel-header">
        <div>
          <p className="section-index">Orders</p>
          <h2>Recent Orders</h2>
        </div>
        <button type="button" className="text-button">
          View All Sales
        </button>
      </header>
      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Product</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {storeOrders.map((order) => (
              <tr key={order.id}>
                <td>{order.id}</td>
                <td>{order.product}</td>
                <td>{order.customer}</td>
                <td>{order.amount}</td>
                <td>
                  <StatusPill status={order.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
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

function ManageStorePage({ items, setItems, showToast }) {
  const config = moduleConfigs.store;
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [mode, setMode] = useState("add");
  const [draft, setDraft] = useState(() => createEmptyItem(config.fields));
  const [pendingDelete, setPendingDelete] = useState(null);
  const [category, setCategory] = useState("ALL");
  const [sortMode, setSortMode] = useState("latest");

  const filteredItems = useMemo(() => {
    const filtered = category === "ALL" ? items : items.filter((item) => item.category === category);
    return [...filtered].sort((a, b) => {
      if (sortMode === "price-low") return Number(a.price) - Number(b.price);
      if (sortMode === "price-high") return Number(b.price) - Number(a.price);
      if (sortMode === "stock") return Number(b.stock === "Unlimited" ? 9999 : b.stock) - Number(a.stock === "Unlimited" ? 9999 : a.stock);
      return 0;
    });
  }, [category, items, sortMode]);

  const openAddForm = () => {
    setMode("add");
    setDraft({ ...createEmptyItem(config.fields), imageUrl: "" });
    setIsFormOpen(true);
  };

  const openEditForm = (item) => {
    setMode("edit");
    setDraft(item);
    setIsFormOpen(true);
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
        "Store product updated successfully.",
      );
    } else {
      persistItems([{ ...draft, id: `store-${Date.now()}` }, ...items], "Store product added successfully.");
    }
    setIsFormOpen(false);
  };

  const confirmDelete = () => {
    persistItems(
      items.filter((item) => item.id !== pendingDelete.id),
      "Store product deleted successfully.",
    );
    setPendingDelete(null);
  };

  return (
    <>
      <PageHeader title="Store Inventory" eyebrow="Manage Store">
        <button type="button" className="primary-button" onClick={openAddForm}>
          Add Product
        </button>
      </PageHeader>

      <main className="admin-page store-page">
        <section className="store-control-grid">
          <div className="store-filter-panel">
            <span>Filter by Category:</span>
            {["ALL", "MUSIC", "MERCH"].map((item) => (
              <button
                type="button"
                key={item}
                className={`store-filter-button${category === item ? " is-active" : ""}`}
                onClick={() => setCategory(item)}
              >
                {item === "ALL" ? "All Products" : item}
              </button>
            ))}
            <select value={sortMode} onChange={(event) => setSortMode(event.target.value)}>
              <option value="latest">Latest Arrivals</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="stock">Stock Level</option>
            </select>
          </div>
          <StoreReports products={items} />
        </section>

        <section className="store-product-grid" aria-label="Store products">
          {filteredItems.map((item) => (
            <StoreProductCard
              key={item.id}
              item={item}
              onEdit={openEditForm}
              onDelete={(product) => setPendingDelete({ id: product.id, label: `${product.title} ${product.type}` })}
            />
          ))}
        </section>

        <RecentOrdersTable />
      </main>

      {isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={config}
            draft={draft}
            mode={mode}
            onChange={(key, value) => setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={handleSubmit}
            onCancel={() => setIsFormOpen(false)}
          />
        </div>
      ) : null}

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
    ) : activePage === "store" ? (
      <ManageStorePage items={content.store} setItems={(nextItems) => updateModuleItems("store", nextItems)} showToast={setToast} />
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
