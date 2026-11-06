import { getAdminEndpoint } from "./adminEndpoints.js";
import {
  transformAdminStoreToBackend,
  transformBackendProduct,
  transformGenericModuleItem,
  transformGenericModuleToBackend,
  transformContentToBackend,
} from "./adminTransformers.js";

function getItemsFromResponse(data, pageKey) {
  if (Array.isArray(data)) return data;
  const items = data?.items ?? data?.[pageKey] ?? data?.products ?? data?.news ?? data?.music ?? data?.videos ?? data?.shows;
  if (!Array.isArray(items)) throw new Error("Invalid API collection response");
  return items;
}

function transformFromBackend(pageKey, item) {
  if (pageKey === "store") return transformBackendProduct(item);
  return transformGenericModuleItem(item);
}

function transformToBackend(pageKey, item) {
  if (pageKey === "store") return transformAdminStoreToBackend(item);
  if (["news", "music", "video"].includes(pageKey)) return transformContentToBackend(pageKey, item);
  return transformGenericModuleToBackend(item);
}

export function createAdminApi(apiClient) {
async function fetchAdminItems(pageKey, fallbackItems) {
  const endpoint = getAdminEndpoint(pageKey);
  if (!endpoint) {
    return { items: fallbackItems, source: "fallback", error: null };
  }

  try {
    const response = await apiClient.get(endpoint);
    const items = getItemsFromResponse(response.data, pageKey).map((item) => transformFromBackend(pageKey, item));
    return { items, source: "api", error: null };
  } catch (error) {
    return { items: [], source: "error", error };
  }
}

async function createAdminItem(pageKey, item) {
  const endpoint = getAdminEndpoint(pageKey);
  const localItem = { ...item, ...(pageKey === "store" ? {} : { id: item.id || `${pageKey}-${Date.now()}` }) };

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
    return { source: "error", error, message: error.response?.data?.message || "Save failed. Please check the fields and retry." };
  }
}

async function updateAdminItem(pageKey, id, item) {
  const endpoint = getAdminEndpoint(pageKey);
  const localItem = { ...item, id };

  if (!endpoint) {
    return { item: localItem, source: "fallback", error: null };
  }

  try {
    const response = await apiClient.put(`${endpoint}/${encodeURIComponent(id)}`, transformToBackend(pageKey, localItem));
    return {
      item: transformFromBackend(pageKey, response.data),
      source: "api",
      error: null,
    };
  } catch (error) {
    return { source: "error", error, message: error.response?.data?.message || "Save failed. Please check the fields and retry." };
  }
}

async function deleteAdminItem(pageKey, id) {
  const endpoint = getAdminEndpoint(pageKey);
  if (!endpoint) {
    return { source: "fallback", error: null };
  }

  try {
    await apiClient.delete(`${endpoint}/${encodeURIComponent(id)}`);
    return { source: "api", error: null };
  } catch (error) {
    return { source: "error", error, message: "Delete failed. No server changes were confirmed. Please try again." };
  }
}

return { fetchAdminItems, createAdminItem, updateAdminItem, deleteAdminItem };
}
