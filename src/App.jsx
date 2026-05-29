import React, { useEffect, useMemo, useState } from "react";
import {
  activityItems,
  metrics,
  musicItems as initialMusicItems,
  navItems,
  newsItems as initialNewsItems,
  orderQueue,
  storeProducts as initialStoreProducts,
} from "./data/adminData";

function getRoute() {
  if (typeof window === "undefined") {
    return "/admin";
  }

  const pathname = window.location.pathname.replace(/\/+$/, "") || "/admin";
  return pathname === "/" ? "/admin" : pathname;
}

function formatPageTitle(activePage) {
  if (activePage === "overview") return "Overview";
  if (activePage === "music") return "Manage Music";
  if (activePage === "store") return "Manage Store";
  return "Manage News";
}

function AppShell({ activePage, onNavigate, children }) {
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/admin" onClick={(event) => onNavigate(event, "/admin")}>
          <span>LAH</span>
          <small>ADMIN CONSOLE</small>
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
          <span>Stitch system</span>
          <strong>The Silent Gallery</strong>
        </div>
      </aside>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <p className="section-index">LAH Official Operations</p>
            <h1>{formatPageTitle(activePage)}</h1>
          </div>
          <div className="admin-actions">
            <button type="button" className="ghost-button">
              Preview Site
            </button>
            <button type="button" className="primary-button">
              Publish
            </button>
          </div>
        </header>

        {children}
      </div>
    </div>
  );
}

function MetricCard({ item }) {
  return (
    <article className="metric-card">
      <p>{item.label}</p>
      <strong>{item.value}</strong>
      <span className={`metric-delta is-${item.tone}`}>{item.delta}</span>
    </article>
  );
}

function OverviewPage() {
  return (
    <main className="admin-page">
      <section className="metrics-grid" aria-label="Admin metrics">
        {metrics.map((item) => (
          <MetricCard key={item.label} item={item} />
        ))}
      </section>

      <section className="overview-grid">
        <article className="admin-panel feature-panel">
          <div>
            <p className="section-index">Current campaign</p>
            <h2>Pre: Prema launch window</h2>
            <p>
              Store, music, and news modules are staged around a single release cycle. Review the queue
              before publishing updates to the live artist site.
            </p>
          </div>
          <div className="campaign-meter" aria-label="Campaign readiness">
            <span style={{ "--value": "76%" }} />
            <strong>76%</strong>
            <small>Ready</small>
          </div>
        </article>

        <article className="admin-panel">
          <header className="panel-header">
            <div>
              <p className="section-index">Activity</p>
              <h2>Editorial queue</h2>
            </div>
            <button type="button" className="text-button">
              View all
            </button>
          </header>

          <div className="activity-list">
            {activityItems.map((item) => (
              <div className="activity-item" key={item.label}>
                <div>
                  <strong>{item.label}</strong>
                  <span>{item.meta}</span>
                </div>
                <em>{item.status}</em>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="admin-panel">
        <header className="panel-header">
          <div>
            <p className="section-index">Orders</p>
            <h2>Fulfillment queue</h2>
          </div>
        </header>
        <DataTable
          columns={["Order", "Customer", "Item", "Total", "Status"]}
          rows={orderQueue.map((item) => [item.id, item.customer, item.item, item.total, item.status])}
        />
      </section>
    </main>
  );
}

function DataTable({ columns, rows }) {
  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("-")}>
              {row.map((cell, index) => (
                <td key={`${cell}-${index}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EditorPanel({ title, kicker, fields, actionLabel }) {
  return (
    <aside className="editor-panel">
      <p className="section-index">{kicker}</p>
      <h2>{title}</h2>
      <form className="admin-form">
        {fields.map((field) => (
          <label key={field.name}>
            <span>{field.label}</span>
            {field.type === "textarea" ? (
              <textarea name={field.name} rows="5" placeholder={field.placeholder} />
            ) : (
              <input name={field.name} type={field.type || "text"} placeholder={field.placeholder} />
            )}
          </label>
        ))}
        <button type="button" className="primary-button">
          {actionLabel}
        </button>
      </form>
    </aside>
  );
}

function ManageMusicPage() {
  const [items] = useState(initialMusicItems);

  return (
    <ManagePage
      title="Music catalog"
      description="Control releases, stream links, campaign status, and editorial metadata for the landing page music section."
      table={
        <DataTable
          columns={["Title", "Type", "Platform", "Status", "Streams", "Date"]}
          rows={items.map((item) => [item.title, item.type, item.platform, item.status, item.streams, item.date])}
        />
      }
      editor={
        <EditorPanel
          kicker="Music editor"
          title="Add release"
          actionLabel="Save release"
          fields={[
            { name: "title", label: "Title", placeholder: "Release title" },
            { name: "type", label: "Type", placeholder: "Official Release" },
            { name: "url", label: "Stream URL", placeholder: "https://..." },
            { name: "notes", label: "Notes", type: "textarea", placeholder: "Internal launch notes" },
          ]}
        />
      }
    />
  );
}

function ManageStorePage() {
  const [items] = useState(initialStoreProducts);

  return (
    <ManagePage
      title="Store inventory"
      description="Review products, pricing, stock status, and release windows for official music and merch."
      table={
        <DataTable
          columns={["Product", "Type", "Category", "Price", "Stock", "Status"]}
          rows={items.map((item) => [item.title, item.type, item.category, item.price, item.stock, item.status])}
        />
      }
      editor={
        <EditorPanel
          kicker="Product editor"
          title="Add product"
          actionLabel="Save product"
          fields={[
            { name: "title", label: "Product title", placeholder: "Pre: Prema" },
            { name: "type", label: "Type", placeholder: "VINYL" },
            { name: "price", label: "Price", placeholder: "$29.99" },
            { name: "stock", label: "Stock", placeholder: "128" },
          ]}
        />
      }
    />
  );
}

function ManageNewsPage() {
  const [items] = useState(initialNewsItems);

  return (
    <ManagePage
      title="News desk"
      description="Stage articles, press mentions, official updates, and newsletter announcements."
      table={
        <DataTable
          columns={["Headline", "Source", "Date", "Status"]}
          rows={items.map((item) => [item.title, item.source, item.date, item.status])}
        />
      }
      editor={
        <EditorPanel
          kicker="Article editor"
          title="Add story"
          actionLabel="Save story"
          fields={[
            { name: "title", label: "Headline", placeholder: "Story headline" },
            { name: "source", label: "Source", placeholder: "Official" },
            { name: "url", label: "Article URL", placeholder: "https://..." },
            { name: "summary", label: "Summary", type: "textarea", placeholder: "Short editorial summary" },
          ]}
        />
      }
    />
  );
}

function ManagePage({ title, description, table, editor }) {
  return (
    <main className="admin-page">
      <section className="admin-panel page-intro-panel">
        <div>
          <p className="section-index">Management</p>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="filter-row" aria-label="Content filters">
          <button type="button" className="filter-pill is-active">
            All
          </button>
          <button type="button" className="filter-pill">
            Draft
          </button>
          <button type="button" className="filter-pill">
            Live
          </button>
        </div>
      </section>

      <section className="manage-grid">
        <article className="admin-panel table-panel">{table}</article>
        {editor}
      </section>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState(getRoute);

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const activePage = useMemo(() => {
    if (route === "/admin/music") return "music";
    if (route === "/admin/store") return "store";
    if (route === "/admin/news") return "news";
    return "overview";
  }, [route]);

  const handleNavigate = (event, href) => {
    event.preventDefault();
    window.history.pushState({}, "", href);
    setRoute(href);
  };

  let page = <OverviewPage />;
  if (activePage === "music") page = <ManageMusicPage />;
  if (activePage === "store") page = <ManageStorePage />;
  if (activePage === "news") page = <ManageNewsPage />;

  return (
    <AppShell activePage={activePage} onNavigate={handleNavigate}>
      {page}
    </AppShell>
  );
}
