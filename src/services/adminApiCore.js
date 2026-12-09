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

export function isTransientError(error) {
  const status = error?.response?.status;
  if (status) return status >= 500;
  return ["ECONNABORTED", "ETIMEDOUT", "ERR_NETWORK"].includes(error?.code);
}

// Lý do lỗi tải cho người dùng (không chứa token/URL ký).
export function loadErrorMessage(error) {
  const status = error?.response?.status;
  if (status === 401 || status === 403) return "Phiên đăng nhập không còn quyền truy cập. Đăng nhập lại rồi thử lại.";
  if (status >= 500) return `Máy chủ đang lỗi (mã ${status}). Thử lại sau ít phút.`;
  if (status) return `Máy chủ từ chối yêu cầu (mã ${status}).`;
  if (error?.code === "ECONNABORTED" || error?.code === "ETIMEDOUT") return "Máy chủ phản hồi quá chậm (quá thời gian chờ).";
  if (error?.code === "ERR_NETWORK") return "Không kết nối được tới máy chủ. Kiểm tra mạng.";
  return "Không đọc được dữ liệu từ máy chủ.";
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

  // Endpoint công khai (vd. /products) cũng được website gọi. Trình duyệt có thể dùng lại bản cache
  // website đã tải (Access-Control-Allow-Origin của website) cho admin -> lỗi CORS. Mỗi lần đọc
  // dùng URL riêng để không bao giờ đọc/ghi chung cache với website.
  const read = () => apiClient.get(endpoint, { params: { _: Date.now() } });
  try {
    let response;
    try {
      response = await read();
    } catch (error) {
      // Lỗi tạm thời (hết giờ chờ, mất mạng, 5xx — vd. backend vừa khởi động) thì thử lại đúng 1 lần.
      if (!isTransientError(error)) throw error;
      response = await read();
    }
    const items = getItemsFromResponse(response.data, pageKey).map((item) => transformFromBackend(pageKey, item));
    return { items, source: "api", error: null };
  } catch (error) {
    return { items: [], source: "error", error, message: loadErrorMessage(error) };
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
