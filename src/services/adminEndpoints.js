const endpointByModule = {
  news: "/news",
  music: "/music",
  video: "/videos",
  tour: "/tour",
  store: "/products",
};

export function getAdminEndpoint(pageKey) {
  return endpointByModule[pageKey];
}
