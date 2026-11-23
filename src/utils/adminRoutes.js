const pageByRoute = {
  "/admin/login": "login",
  "/admin/home": "home",
  "/admin/music": "music",
  "/admin/news": "news",
  "/admin/video": "video",
  "/admin/store": "store",
  "/admin/orders": "orders",
  "/admin/tour": "tour",
  "/admin/gallery": "gallery",
  "/admin/profile": "profile",
  "/admin/newsletter": "newsletter",
  "/admin/settings": "settings",
};

export function getPageFromRoute(route) {
  return pageByRoute[route] ?? "dashboard";
}
