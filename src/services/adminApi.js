import { defaultCredentials } from "../data/adminData";
import apiClient from "../utils/apiClient";
import {
  transformAdminStoreToBackend,
  transformBackendProduct,
  transformGenericModuleItem,
  transformGenericModuleToBackend,
} from "./adminTransformers";

const endpointByModule = {
  news: "/news",
  music: "/music",
  video: "/videos",
  tour: "/tour",
  store: "/products",
};

function getItemsFromResponse(data, pageKey) {
  if (Array.isArray(data)) return data;
  return data.items ?? data[pageKey] ?? data.products ?? data.news ?? data.music ?? data.videos ?? data.shows ?? [];
}

function transformFromBackend(pageKey, item) {
  if (pageKey === "store") return transformBackendProduct(item);
  return transformGenericModuleItem(item);
}

function transformToBackend(pageKey, item) {
  if (pageKey === "store") return transformAdminStoreToBackend(item);
  return transformGenericModuleToBackend(item);
}

export async function loginAdmin(credentials) {
  try {
    const response = await apiClient.post("/auth/login", {
      email: credentials.email.trim(),
      password: credentials.password,
    });

    return {
      ok: true,
      source: "api",
      token: response.data?.token ?? response.data?.accessToken,
      user: response.data?.user,
    };
  } catch (error) {
    const matchesDemo =
      credentials.email.trim() === defaultCredentials.email && credentials.password === defaultCredentials.password;

    if (!matchesDemo) {
      return {
        ok: false,
        source: "fallback",
        error,
        message: "Invalid admin credentials.",
      };
    }

    return {
      ok: true,
      source: "fallback",
      token: "local-demo-admin",
      user: { email: defaultCredentials.email, role: "Local Admin" },
      message: "Auth API is unavailable. Using local demo admin access.",
    };
  }
}

export async function fetchAdminItems(pageKey, fallbackItems) {
  const endpoint = endpointByModule[pageKey];
  if (!endpoint) {
    return { items: fallbackItems, source: "fallback", error: null };
  }

  try {
    const response = await apiClient.get(endpoint);
    const items = getItemsFromResponse(response.data, pageKey).map((item) => transformFromBackend(pageKey, item));
    return { items, source: "api", error: null };
  } catch (error) {
    return { items: fallbackItems, source: "fallback", error };
  }
}

export async function createAdminItem(pageKey, item) {
  const endpoint = endpointByModule[pageKey];
  const localItem = { ...item, id: item.id || `${pageKey}-${Date.now()}` };

  if (!endpoint) {
    return { item: localItem, source: "fallback", error: null };
  }

  try {
    const response = await apiClient.post(endpoint, transformToBackend(pageKey, localItem));
    return {
      item: transformFromBackend(pageKey, response.data),
      source: "api",
      error: null,
    };
  } catch (error) {
    return { item: localItem, source: "fallback", error };
  }
}

export async function updateAdminItem(pageKey, id, item) {
  const endpoint = endpointByModule[pageKey];
  const localItem = { ...item, id };

  if (!endpoint) {
    return { item: localItem, source: "fallback", error: null };
  }

  try {
    const response = await apiClient.put(`${endpoint}/${id}`, transformToBackend(pageKey, localItem));
    return {
      item: transformFromBackend(pageKey, response.data),
      source: "api",
      error: null,
    };
  } catch (error) {
    return { item: localItem, source: "fallback", error };
  }
}

export async function deleteAdminItem(pageKey, id) {
  const endpoint = endpointByModule[pageKey];
  if (!endpoint) {
    return { source: "fallback", error: null };
  }

  try {
    await apiClient.delete(`${endpoint}/${id}`);
    return { source: "api", error: null };
  } catch (error) {
    return { source: "fallback", error };
  }
}
