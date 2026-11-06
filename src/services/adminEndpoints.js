const endpointByModule = {
  newsletter: "/admin/newsletter",
  news: "/admin/news",
  music: "/admin/music",
  video: "/admin/videos",
  tour: "/tour",
  store: "/products",
};

export function getAdminEndpoint(pageKey) {
  return endpointByModule[pageKey];
}
