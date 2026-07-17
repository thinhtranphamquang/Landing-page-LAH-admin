import React, { useEffect, useMemo, useState } from "react";
import {
  defaultCredentials,
  moduleConfigs,
  navItems,
  profileData,
  recentActivity,
} from "./data/adminData";
import {
  createAdminItem,
  deleteAdminItem,
  fetchAdminItems,
  loginAdmin,
  updateAdminItem,
} from "./services/adminApi";
import { getPageFromRoute } from "./utils/adminRoutes";

const AUTH_STORAGE_KEY = "lah-admin-authenticated";
const PROFILE_STORAGE_KEY = "lah-admin-profile";

const heroImages = {
  dashboard: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1200&q=80",
  music: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80",
  video: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80",
  store: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=900&q=80",
  tour: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1100&q=80",
  profile: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80",
};

function getRoute() {
  if (typeof window === "undefined") return "/admin/login";
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/admin";
  return pathname === "/" ? "/admin" : pathname;
}

function splitDisplay(text) {
  return text.toUpperCase().replaceAll(" ", "").split("").join(" ");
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

function readProfile() {
  try {
    const stored = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    return stored ? { ...profileData, ...JSON.parse(stored) } : profileData;
  } catch {
    return profileData;
  }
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await onLogin(values);
    if (!result.ok) {
      setError(result.message || "Unable to sign in.");
      return;
    }
    setError("");
  };

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="login-brand">
          <span>LAH</span>
          <p>Management</p>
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
  const activeItem = navItems.find((item) => item.id === activePage) ?? navItems[0];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin" onClick={(event) => onNavigate(event, "/admin")}>
          <span>LAH</span>
          <small>Management</small>
        </a>

        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => (
            <a
              key={item.id}
              className={activePage === item.id ? "is-active" : ""}
              href={item.href}
              onClick={(event) => onNavigate(event, item.href)}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="admin-sidebar-note">
          <button type="button" className="text-button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-global-topbar">
          <a className="topbar-brand" href="/admin" onClick={(event) => onNavigate(event, "/admin")}>
            LAH
          </a>
          <span className="topbar-divider" />
          <p>{activeItem.kicker}</p>
          <div className="topbar-actions">
            <div className="search-control">
              <span aria-hidden="true">Search</span>
              <input type="search" placeholder={activeItem.searchPlaceholder || "Search content"} />
            </div>
            <button type="button" className="primary-button compact-button">
              Add New
            </button>
          </div>
        </header>
        <div className="admin-workspace">{children}</div>
      </div>
    </div>
  );
}

function PageHero({ title, eyebrow, children }) {
  return (
    <header className="page-hero">
      <div>
        <h1>{splitDisplay(title)}</h1>
        {eyebrow ? <p className="hero-kicker">{eyebrow}</p> : null}
      </div>
      {children ? <div className="admin-actions">{children}</div> : null}
    </header>
  );
}

function StatusPill({ status }) {
  return <span className={`status-pill is-${String(status).toLowerCase().replaceAll(" ", "-")}`}>{status}</span>;
}

function ActionMenu({ onEdit, onDelete, showPreview = true }) {
  return (
    <div className="row-actions">
      <button type="button" className="icon-button" aria-label="Edit" onClick={onEdit}>
        Edit
      </button>
      {showPreview ? (
        <button type="button" className="icon-button" aria-label="Preview">
          View
        </button>
      ) : null}
      <button type="button" className="icon-button danger-icon" aria-label="Delete" onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}

function DashboardPage({ dataSummary }) {
  return (
    <main className="admin-page dashboard-page">
      <PageHero title="Dashboard" eyebrow="Executive overview // Q4 status report" />

      <section className="dashboard-grid" aria-label="Dashboard metrics">
        <article className="stat-panel">
          <p className="section-index">Total releases</p>
          <strong>{dataSummary.music.toString().padStart(2, "0")}</strong>
          <span>+2 this month</span>
        </article>

        <article className="feature-image-panel">
          <img src={heroImages.dashboard} alt="" />
          <div>
            <p>Press coverage</p>
            <h2>Global news reach</h2>
          </div>
        </article>

        <article className="stat-panel dark-panel">
          <p className="section-index">Store orders</p>
          <strong>142</strong>
          <span>Pending shipment: 12</span>
        </article>
      </section>

      <section className="editorial-list-section">
        <header className="section-header-line">
          <h2>Recent Activity</h2>
          <button type="button" className="text-button">
            View all archive
          </button>
        </header>
        <div className="activity-feed">
          {recentActivity.map((item, index) => (
            <article className="activity-row" key={item.title}>
              <time>{`${String(12 - index * 2).padStart(2, "0")} OCT 23`}</time>
              <div>
                <h3>{item.title}</h3>
                <p>{item.area} department</p>
              </div>
              <StatusPill status={item.status} />
            </article>
          ))}
        </div>
      </section>
    </main>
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

function useCrudPage(pageKey, items, setItems, showToast) {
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

  const persistItems = (nextItems, message) => {
    setItems(nextItems);
    writeItems(config, nextItems);
    showToast(message);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (mode === "edit") {
      const result = await updateAdminItem(pageKey, draft.id, draft);
      persistItems(
        items.map((item) => (item.id === draft.id ? result.item : item)),
        result.source === "api"
          ? `${config.title} item updated successfully.`
          : `${config.title} item saved locally. API is unavailable.`,
      );
    } else {
      const result = await createAdminItem(pageKey, draft);
      persistItems(
        [result.item, ...items],
        result.source === "api"
          ? `${config.title} item added successfully.`
          : `${config.title} item saved locally. API is unavailable.`,
      );
    }
    setIsFormOpen(false);
  };

  const confirmDelete = async () => {
    const result = await deleteAdminItem(pageKey, pendingDelete.id);
    persistItems(
      items.filter((item) => item.id !== pendingDelete.id),
      result.source === "api"
        ? `${config.title} item deleted successfully.`
        : `${config.title} item deleted locally. API is unavailable.`,
    );
    setPendingDelete(null);
  };

  return {
    config,
    isFormOpen,
    mode,
    draft,
    pendingDelete,
    openAddForm,
    openEditForm,
    setDraft,
    setPendingDelete,
    handleSubmit,
    confirmDelete,
    closeForm: () => setIsFormOpen(false),
  };
}

function ContentModulePage({ pageKey, items, setItems, showToast }) {
  const crud = useCrudPage(pageKey, items, setItems, showToast);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = normalizedQuery
    ? items.filter((item) =>
        crud.config.columns.some((column) => String(item[column.key] ?? "").toLowerCase().includes(normalizedQuery)),
      )
    : items;
  const gridTemplateColumns = `repeat(${crud.config.columns.length}, minmax(10rem, 1fr)) 7rem`;

  const renderValue = (column, item) => {
    const value = item[column.key];
    if (!value) return <span className="empty-value">-</span>;

    if (column.key.toLowerCase().includes("image")) {
      return <img className="module-thumbnail" src={value} alt="" />;
    }

    if (column.key === "email") {
      return <a href={`mailto:${value}`}>{value}</a>;
    }

    return <span title={String(value)}>{value}</span>;
  };

  return (
    <>
      <main className="admin-page content-module-page">
        <PageHero title={crud.config.title.replace(/^Manage /, "")} eyebrow={crud.config.description}>
          <button type="button" className="primary-button" onClick={crud.openAddForm}>
            {crud.config.addLabel}
          </button>
        </PageHero>

        <section className="module-toolbar" aria-label={`${crud.config.title} tools`}>
          <label>
            <span>Search content</span>
            <input
              type="search"
              value={query}
              placeholder="Search all fields"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <p>{filteredItems.length} records</p>
        </section>

        <section className="module-table" aria-label={crud.config.title}>
          <div className="module-table-head" style={{ gridTemplateColumns }}>
            {crud.config.columns.map((column) => (
              <span key={column.key}>{column.label}</span>
            ))}
            <span>Actions</span>
          </div>
          {filteredItems.map((item) => (
            <article className="module-table-row" style={{ gridTemplateColumns }} key={item.id}>
              {crud.config.columns.map((column) => (
                <div className="module-cell" key={column.key}>
                  <span className="mobile-column-label">{column.label}</span>
                  {renderValue(column, item)}
                </div>
              ))}
              <ActionMenu
                onEdit={() => crud.openEditForm(item)}
                onDelete={() => crud.setPendingDelete({
                  id: item.id,
                  label: item.title || item.headline || item.email,
                })}
                showPreview={false}
              />
            </article>
          ))}
          {filteredItems.length === 0 ? (
            <div className="module-empty-state">
              <p>No matching content.</p>
              <button type="button" className="text-button" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          ) : null}
        </section>
      </main>
      {crud.isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={crud.config}
            draft={crud.draft}
            mode={crud.mode}
            onChange={(key, value) => crud.setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={crud.handleSubmit}
            onCancel={crud.closeForm}
          />
        </div>
      ) : null}
      <ConfirmDialog pendingDelete={crud.pendingDelete} onCancel={() => crud.setPendingDelete(null)} onConfirm={crud.confirmDelete} />
    </>
  );
}

function MusicPage({ items, setItems, showToast }) {
  const crud = useCrudPage("music", items, setItems, showToast);
  const [filter, setFilter] = useState("ALL");

  const filteredItems = filter === "ALL" ? items : items.filter((item) => item.releaseType === filter);

  return (
    <>
      <main className="admin-page catalog-page">
        <PageHero title="Manage Music">
          <button type="button" className="primary-button" onClick={crud.openAddForm}>
            Add New Music
          </button>
        </PageHero>

        <div className="catalog-tabs">
          {["ALL", "ALBUM", "SINGLE & EP", "COMPILATION", "MOVIE", "OTHER"].map((item) => (
            <button
              type="button"
              key={item}
              className={filter === item ? "is-active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
          <span>Sort by: Release date</span>
        </div>

        <section className="catalog-list" aria-label="Music catalog">
          <div className="catalog-head">
            <span>Title</span>
            <span>Type</span>
            <span>Format</span>
            <span>Release Date</span>
            <span>Actions</span>
          </div>
          {filteredItems.map((item) => (
            <article className="catalog-row" key={item.id}>
              <div className="media-title">
                <img src={heroImages.music} alt="" />
                <div>
                  <h2>{item.title}</h2>
                  <p>Artist: LAH collective</p>
                </div>
              </div>
              <StatusPill status={item.releaseType} />
              <span>{item.platform}</span>
              <time>{item.date}</time>
              <ActionMenu
                onEdit={() => crud.openEditForm(item)}
                onDelete={() => crud.setPendingDelete({ id: item.id, label: item.title })}
              />
            </article>
          ))}
        </section>
      </main>
      {crud.isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={crud.config}
            draft={crud.draft}
            mode={crud.mode}
            onChange={(key, value) => crud.setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={crud.handleSubmit}
            onCancel={crud.closeForm}
          />
        </div>
      ) : null}
      <ConfirmDialog pendingDelete={crud.pendingDelete} onCancel={() => crud.setPendingDelete(null)} onConfirm={crud.confirmDelete} />
    </>
  );
}

function NewsPage({ items, setItems, showToast }) {
  const crud = useCrudPage("news", items, setItems, showToast);

  return (
    <>
      <main className="admin-page news-page">
        <PageHero title="Manage News" eyebrow="Curation of editorial announcements and artist updates">
          <button type="button" className="ghost-button large-button" onClick={crud.openAddForm}>
            Create News
          </button>
        </PageHero>

        <section className="search-band">
          <label>
            <span>Search database</span>
            <input type="search" placeholder="Title, keyword or year" />
          </label>
          <label>
            <span>Filter by date</span>
            <input type="text" placeholder="MM/DD/YYYY" />
          </label>
        </section>

        <section className="news-table" aria-label="News articles">
          <div className="news-head">
            <span>Date</span>
            <span>Title</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          {items.map((item) => (
            <article className="news-row" key={item.id}>
              <time>{item.date}</time>
              <div>
                <h2>{item.title}</h2>
                <p>{item.source}</p>
              </div>
              <StatusPill status={item.status} />
              <ActionMenu
                onEdit={() => crud.openEditForm(item)}
                onDelete={() => crud.setPendingDelete({ id: item.id, label: item.title })}
              />
            </article>
          ))}
        </section>
      </main>
      {crud.isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={crud.config}
            draft={crud.draft}
            mode={crud.mode}
            onChange={(key, value) => crud.setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={crud.handleSubmit}
            onCancel={crud.closeForm}
          />
        </div>
      ) : null}
      <ConfirmDialog pendingDelete={crud.pendingDelete} onCancel={() => crud.setPendingDelete(null)} onConfirm={crud.confirmDelete} />
    </>
  );
}

function VideoPage({ items, setItems, showToast }) {
  const crud = useCrudPage("video", items, setItems, showToast);

  return (
    <>
      <main className="admin-page video-page">
        <PageHero
          title="Manage Video"
          eyebrow="Curate the visual identity. Manage music video releases, teaser backgrounds, and promotional media."
        >
          <button type="button" className="primary-button" onClick={crud.openAddForm}>
            Add New
          </button>
        </PageHero>

        <section className="video-asset-grid" aria-label="Video assets">
          {items.map((item, index) => (
            <article className="video-card" key={item.id}>
              <div className="video-frame">
                <img src={index % 2 === 0 ? heroImages.video : heroImages.dashboard} alt="" />
                {item.label === "NEW VIDEO" ? <span>New video</span> : null}
              </div>
              <div className="video-card-copy">
                <h2>{item.title}</h2>
                <ActionMenu
                  onEdit={() => crud.openEditForm(item)}
                  onDelete={() => crud.setPendingDelete({ id: item.id, label: item.title })}
                />
              </div>
              <div className="toggle-row">
                <span>New video tag</span>
                <button type="button" className={item.label === "NEW VIDEO" ? "toggle is-on" : "toggle"} aria-label="Toggle new video tag" />
              </div>
              <div className="toggle-row">
                <span>Teaser background</span>
                <button type="button" className={item.teaserUrl ? "toggle is-on" : "toggle"} aria-label="Toggle teaser background" />
              </div>
            </article>
          ))}
          <button type="button" className="upload-tile" onClick={crud.openAddForm}>
            <strong>+</strong>
            <span>Upload new asset</span>
          </button>
        </section>
      </main>
      {crud.isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={crud.config}
            draft={crud.draft}
            mode={crud.mode}
            onChange={(key, value) => crud.setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={crud.handleSubmit}
            onCancel={crud.closeForm}
          />
        </div>
      ) : null}
      <ConfirmDialog pendingDelete={crud.pendingDelete} onCancel={() => crud.setPendingDelete(null)} onConfirm={crud.confirmDelete} />
    </>
  );
}

function StorePage({ items, setItems, showToast }) {
  const crud = useCrudPage("store", items, setItems, showToast);
  const [category, setCategory] = useState("ALL");
  const filteredItems = category === "ALL" ? items : items.filter((item) => item.category === category);
  const totalValue = items.reduce((total, item) => {
    const stock = item.stock === "Unlimited" ? 100 : Number(item.stock || 0);
    return total + Number(item.price || 0) * stock;
  }, 0);

  return (
    <>
      <main className="admin-page store-page">
        <PageHero title="Manage Store">
          <button type="button" className="primary-button" onClick={crud.openAddForm}>
            Add New
          </button>
        </PageHero>

        <section className="store-layout">
          <aside className="store-sidebar-panel">
            <p className="section-index">Categories</p>
            {["ALL", "MUSIC", "MERCH"].map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "is-active" : ""}
                onClick={() => setCategory(item)}
              >
                <span>{item === "ALL" ? "Archive" : item}</span>
                <em>{item === "ALL" ? items.length : items.filter((product) => product.category === item).length}</em>
              </button>
            ))}
            <div className="sales-card">
              <span>Total sales</span>
              <strong>${totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>
              <small>+12% vs last month</small>
            </div>
          </aside>

          <section className="inventory-list" aria-label="Store inventory">
            <header>
              <p>Showing {filteredItems.length} items</p>
              <div>
                <button type="button" className="text-button">
                  Filter
                </button>
                <button type="button" className="text-button">
                  Export
                </button>
              </div>
            </header>
            {filteredItems.map((item) => (
              <article className="inventory-row" key={item.id}>
                <img src={item.imageUrl || heroImages.store} alt="" />
                <div>
                  <p>{item.type}</p>
                  <h2>{item.title}</h2>
                </div>
                <div>
                  <span>Price</span>
                  <strong>${Number(item.price || 0).toFixed(2)}</strong>
                </div>
                <div>
                  <span>Inventory</span>
                  <strong className={Number(item.stock) <= 12 ? "danger-copy" : ""}>
                    {item.stock === "Unlimited" ? "Infinity" : `${item.stock || 0} unit`}
                  </strong>
                </div>
                <ActionMenu
                  onEdit={() => crud.openEditForm(item)}
                  onDelete={() => crud.setPendingDelete({ id: item.id, label: `${item.title} ${item.type}` })}
                />
              </article>
            ))}
          </section>
        </section>
      </main>
      {crud.isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={crud.config}
            draft={crud.draft}
            mode={crud.mode}
            onChange={(key, value) => crud.setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={crud.handleSubmit}
            onCancel={crud.closeForm}
          />
        </div>
      ) : null}
      <ConfirmDialog pendingDelete={crud.pendingDelete} onCancel={() => crud.setPendingDelete(null)} onConfirm={crud.confirmDelete} />
    </>
  );
}

function TourPage({ items, setItems, showToast }) {
  const crud = useCrudPage("tour", items, setItems, showToast);

  return (
    <>
      <main className="admin-page tour-page">
        <section className="tour-intro">
          <div>
            <p className="section-index">Manage Tour</p>
            <h1>ManageTour</h1>
            <p>Scheduling, venue management, and ticket distribution for upcoming shows.</p>
          </div>
          <div className="tour-stats">
            <span>Total dates <strong>{items.length.toString().padStart(2, "0")}</strong></span>
            <span>Sold out <strong>18</strong></span>
          </div>
          <button type="button" className="primary-button" onClick={crud.openAddForm}>
            Add New Show
          </button>
        </section>

        <section className="tour-table" aria-label="Upcoming shows">
          <header>
            <span>Date</span>
            <span>Venue</span>
            <span>City</span>
            <span>Status</span>
            <span>Ticket link</span>
          </header>
          {items.map((item, index) => (
            <article key={item.id}>
              <time>{item.date}</time>
              <strong>{item.venue}</strong>
              <span>{item.city}</span>
              <StatusPill status={index === 1 ? "Sold out" : "On sale"} />
              <button type="button" className="text-button" onClick={() => crud.openEditForm(item)}>
                {item.detailsLabel || "Active"}
              </button>
            </article>
          ))}
        </section>

        <section className="tour-logistics">
          <div className="tour-map">
            <img src={heroImages.tour} alt="" />
            <button type="button" className="ghost-button">
              Live route map
            </button>
          </div>
          <div>
            <p className="section-index">Logistics overview</p>
            <p>
              We are coordinating travel blocks, venue handoffs, and ticketing status across the current
              campaign.
            </p>
            <div className="logistics-cards">
              <article>
                <span>Last update</span>
                <strong>2026.05.29</strong>
              </article>
              <article className="alert-card">
                <span>Alert</span>
                <strong>London VIP sold</strong>
              </article>
            </div>
          </div>
        </section>
      </main>
      {crud.isFormOpen ? (
        <div className="dialog-layer" role="presentation">
          <ContentForm
            config={crud.config}
            draft={crud.draft}
            mode={crud.mode}
            onChange={(key, value) => crud.setDraft((current) => ({ ...current, [key]: value }))}
            onSubmit={crud.handleSubmit}
            onCancel={crud.closeForm}
          />
        </div>
      ) : null}
      <ConfirmDialog pendingDelete={crud.pendingDelete} onCancel={() => crud.setPendingDelete(null)} onConfirm={crud.confirmDelete} />
    </>
  );
}

function ProfilePage({ showToast }) {
  const [profile, setProfile] = useState(readProfile);
  const [draft, setDraft] = useState(profile);

  const handleSubmit = (event) => {
    event.preventDefault();
    setProfile(draft);
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(draft));
    showToast("Profile saved successfully.");
  };

  return (
    <main className="admin-page profile-page">
      <section className="profile-grid">
        <div>
          <img className="profile-portrait" src={heroImages.profile} alt="Artist portrait" />
          <label className="profile-field">
            <span>Public name</span>
            <input
              value={draft.publicName}
              onChange={(event) => setDraft((current) => ({ ...current, publicName: event.target.value }))}
            />
          </label>
          <label className="profile-field">
            <span>Location</span>
            <input
              value={draft.location}
              onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))}
            />
          </label>
        </div>

        <form className="profile-editor" onSubmit={handleSubmit}>
          <header>
            <p className="section-index">Artist biography</p>
            <div className="editor-tools" aria-label="Formatting tools">
              <button type="button">B</button>
              <button type="button">I</button>
              <button type="button">Link</button>
              <button type="button">List</button>
            </div>
          </header>
          <textarea
            value={draft.biography}
            onChange={(event) => setDraft((current) => ({ ...current, biography: event.target.value }))}
          />
          <div className="profile-meta-grid">
            <label className="profile-field">
              <span>Genre tags</span>
              <input
                value={draft.genreTags}
                onChange={(event) => setDraft((current) => ({ ...current, genreTags: event.target.value }))}
              />
            </label>
            <label className="profile-field">
              <span>Management contact</span>
              <input
                value={draft.contact}
                onChange={(event) => setDraft((current) => ({ ...current, contact: event.target.value }))}
              />
            </label>
          </div>
          <div className="profile-actions">
            <button type="button" className="text-button" onClick={() => setDraft(profile)}>
              Discard changes
            </button>
            <button type="submit" className="primary-button large-button">
              Save Profile
            </button>
          </div>
        </form>
      </section>

      <section className="gallery-assets">
        <p className="section-index">Gallery assets</p>
        <div>
          {[heroImages.music, heroImages.tour, heroImages.video].map((image) => (
            <img src={image} alt="" key={image} />
          ))}
          <button type="button" className="upload-tile small-upload">
            <strong>+</strong>
            <span>Add media</span>
          </button>
        </div>
      </section>
    </main>
  );
}

function PlaceholderPage({ activePage }) {
  return (
    <main className="admin-page">
      <PageHero title={activePage} eyebrow="Module placeholder" />
      <section className="empty-module">
        <p>This module is present in navigation but has not been connected to data yet.</p>
      </section>
    </main>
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
    if (!isAuthenticated) return undefined;

    let isMounted = true;

    Object.entries(moduleConfigs).forEach(async ([key, config]) => {
      const result = await fetchAdminItems(key, readItems(config));
      if (!isMounted) return;
      setContent((current) => ({ ...current, [key]: result.items }));
      if (result.source === "api") {
        writeItems(config, result.items);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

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

  const handleLogin = async (credentials) => {
    const result = await loginAdmin(credentials);
    if (!result.ok) return result;

    window.localStorage.setItem(AUTH_STORAGE_KEY, "true");
    window.localStorage.setItem("lah-admin-token", result.token || "");
    setIsAuthenticated(true);
    window.history.replaceState({}, "", "/admin");
    setRoute("/admin");
    setToast(result.source === "api" ? "Admin login successful." : result.message || "Local admin login successful.");
    return { ok: true };
  };

  const handleLogout = () => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.localStorage.removeItem("lah-admin-token");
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

  const dataSummary = Object.fromEntries(Object.entries(content).map(([key, items]) => [key, items.length]));
  const page =
    activePage === "dashboard" ? (
      <DashboardPage dataSummary={dataSummary} />
    ) : activePage === "home" ? (
      <ContentModulePage items={content.home} pageKey="home" setItems={(nextItems) => updateModuleItems("home", nextItems)} showToast={setToast} />
    ) : activePage === "music" ? (
      <MusicPage items={content.music} setItems={(nextItems) => updateModuleItems("music", nextItems)} showToast={setToast} />
    ) : activePage === "news" ? (
      <NewsPage items={content.news} setItems={(nextItems) => updateModuleItems("news", nextItems)} showToast={setToast} />
    ) : activePage === "video" ? (
      <VideoPage items={content.video} setItems={(nextItems) => updateModuleItems("video", nextItems)} showToast={setToast} />
    ) : activePage === "store" ? (
      <StorePage items={content.store} setItems={(nextItems) => updateModuleItems("store", nextItems)} showToast={setToast} />
    ) : activePage === "tour" ? (
      <TourPage items={content.tour} setItems={(nextItems) => updateModuleItems("tour", nextItems)} showToast={setToast} />
    ) : activePage === "gallery" ? (
      <ContentModulePage items={content.gallery} pageKey="gallery" setItems={(nextItems) => updateModuleItems("gallery", nextItems)} showToast={setToast} />
    ) : activePage === "profile" ? (
      <ProfilePage showToast={setToast} />
    ) : activePage === "newsletter" ? (
      <ContentModulePage items={content.newsletter} pageKey="newsletter" setItems={(nextItems) => updateModuleItems("newsletter", nextItems)} showToast={setToast} />
    ) : (
      <PlaceholderPage activePage={activePage} />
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
