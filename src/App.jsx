import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { moduleConfigs } from "./data/adminData";
import { fetchAdminItems } from "./services/adminApi";
import { getAdminEndpoint } from "./services/adminEndpoints";
import { createSessionMonitor } from "./services/sessionMonitor.js";
import { getPageFromRoute } from "./utils/adminRoutes";
import {
  loginAdmin,
  signOutAdmin,
  verifyAdminSession,
  supabase,
  authErrorMessage,
} from "./services/adminAuth";
import {
  AppShell,
  CollectionPage,
  DashboardPage,
  LoginPage,
  ProfilePage,
  SettingsPage,
  Toast,
} from "./components/AdminUI";
import { OrdersPage } from "./components/OrdersPage";

function getRoute() {
  if (typeof window === "undefined") return "/admin/login";
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/admin";
  return pathname === "/" ? "/admin" : pathname;
}
function readItems(config) {
  const pageKey = Object.keys(moduleConfigs).find(
    (key) => moduleConfigs[key] === config,
  );
  if (getAdminEndpoint(pageKey)) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(config.storageKey));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function writeItems(config, items) {
  if (
    Object.entries(moduleConfigs).some(
      ([key, value]) => value === config && getAdminEndpoint(key),
    )
  )
    return;
  window.localStorage.setItem(config.storageKey, JSON.stringify(items));
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const [toast, setToast] = useState("");
  const dirtyRef = useRef(false);
  const onDirtyChange = useCallback((value) => {
    dirtyRef.current = value;
  }, []);
  const [adminUser, setAdminUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [loadStates, setLoadStates] = useState({});
  const [reload, setReload] = useState(0);
  const [content, setContent] = useState(() =>
    Object.fromEntries(
      Object.entries(moduleConfigs).map(([key, config]) => [
        key,
        readItems(config),
      ]),
    ),
  );

  useEffect(() => {
    let active = true;
    window.localStorage.removeItem("lah-admin-authenticated");
    window.localStorage.removeItem("lah-admin-token");
    const monitor = createSessionMonitor({
      verify: verifyAdminSession,
      onVerified: user => { setIsAuthenticated(true); setAdminUser(user); },
      onDenied: error => {
        setIsAuthenticated(false);
        setAdminUser(null);
        if (error) setToast(authErrorMessage(error));
      },
      onUnavailable: () => setToast("Kết nối xác minh tài khoản đang gián đoạn. Nội dung đang nhập được giữ lại; hệ thống sẽ thử lại."),
      onSettled: () => setAuthChecking(false),
    });
    const check = monitor.check;
    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        monitor.invalidate();
        if (active) {
          setIsAuthenticated(false);
          setAdminUser(null);
          setAuthChecking(false);
        }
      } else {
        // Keep Supabase auth callbacks synchronous; verification runs outside its lock.
        window.setTimeout(() => {
          if (active) void check();
        }, 0);
      }
    }).data.subscription;
    const denied = () => {
      monitor.invalidate();
      setIsAuthenticated(false);
      setAdminUser(null);
      setToast("Quyền quản trị không còn hiệu lực. Vui lòng đăng nhập lại.");
      void signOutAdmin().catch(() => {});
    };
    window.addEventListener("focus", check);
    window.addEventListener("lah-admin-access-denied", denied);
    const timer = window.setInterval(check, 60000);
    void check();
    return () => {
      active = false;
      monitor.dispose();
      subscription?.unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener("focus", check);
      window.removeEventListener("lah-admin-access-denied", denied);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    let isMounted = true;

    Object.entries(moduleConfigs).forEach(async ([key, config]) => {
      setLoadStates((states) => ({ ...states, [key]: { source: "loading" } }));
      const result = await fetchAdminItems(key, readItems(config));
      if (!isMounted) return;
      setLoadStates((states) => ({
        ...states,
        [key]: { source: result.source, message: result.message },
      }));
      setContent((current) => ({ ...current, [key]: result.items }));
      if (result.source === "api") {
        writeItems(config, result.items);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, reload]);

  useEffect(() => {
    const handlePopState = () => {
      if (
        dirtyRef.current &&
        !window.confirm("Bạn có thay đổi chưa lưu. Rời trang và bỏ thay đổi?")
      ) {
        window.history.pushState({}, "", route);
        return;
      }
      dirtyRef.current = false;
      setRoute(getRoute());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [route]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(""), 6000);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  useEffect(() => {
    if (!authChecking && !isAuthenticated && route !== "/admin/login") {
      window.history.replaceState({}, "", "/admin/login");
      setRoute("/admin/login");
    }
  }, [authChecking, isAuthenticated, route]);

  useEffect(() => {
    const leaving = (event) => {
      if (dirtyRef.current) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", leaving);
    return () => window.removeEventListener("beforeunload", leaving);
  }, []);
  useEffect(() => {
    if (isAuthenticated && route === "/admin/login") {
      window.history.replaceState({}, "", "/admin");
      setRoute("/admin");
    }
  }, [isAuthenticated, route]);

  const activePage = useMemo(() => getPageFromRoute(route), [route]);

  const handleNavigate = (event, href) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (href === route) return;
    if (
      dirtyRef.current &&
      !window.confirm("Bạn có thay đổi chưa lưu. Rời trang và bỏ thay đổi?")
    )
      return;
    dirtyRef.current = false;
    window.history.pushState({}, "", href);
    setRoute(href);
    window.scrollTo({ top: 0 });
    window.setTimeout(
      () =>
        document
          .querySelector(".topbar-title")
          ?.focus({ preventScroll: true }),
      0,
    );
  };

  const handleLogin = async (credentials) => {
    const result = await loginAdmin(credentials);
    if (!result.ok) return result;

    setAdminUser(result.user);
    setIsAuthenticated(true);
    window.history.replaceState({}, "", "/admin");
    setRoute("/admin");
    setToast("Đăng nhập thành công. Chào mừng bạn trở lại!");
    return { ok: true };
  };

  const handleLogout = async () => {
    if (
      dirtyRef.current &&
      !window.confirm("Bạn có thay đổi chưa lưu. Đăng xuất và bỏ thay đổi?")
    )
      return;
    try {
      await signOutAdmin();
      setIsAuthenticated(false);
      window.history.replaceState({}, "", "/admin/login");
      setRoute("/admin/login");
    } catch {
      setToast("Chưa thể đăng xuất. Vui lòng thử lại.");
    }
  };

  const updateModuleItems = (pageKey, nextItems) => {
    setContent((current) => ({ ...current, [pageKey]: nextItems }));
  };

  if (authChecking)
    return (
      <main className="auth-loading" role="status">
        <span className="spinner" />
        <p>Đang xác minh tài khoản…</p>
      </main>
    );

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
      <DashboardPage
        content={content}
        loadStates={loadStates}
        onNavigate={handleNavigate}
      />
    ) : moduleConfigs[activePage] ? (
      <CollectionPage
        key={activePage}
        pageKey={activePage}
        items={content[activePage]}
        loadState={loadStates[activePage]}
        setItems={(items) => updateModuleItems(activePage, items)}
        onRetry={() => setReload((n) => n + 1)}
        showToast={setToast}
        onDirtyChange={onDirtyChange}
      />
    ) : activePage === "orders" ? (
      <OrdersPage showToast={setToast} />
    ) : activePage === "profile" ? (
      <ProfilePage showToast={setToast} onDirtyChange={onDirtyChange} />
    ) : (
      <SettingsPage user={adminUser} onLogout={handleLogout} />
    );

  return (
    <>
      <AppShell
        activePage={activePage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        user={adminUser}
      >
        {page}
      </AppShell>
      <Toast toast={toast} onDismiss={() => setToast("")} />
    </>
  );
}
