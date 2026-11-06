import axios from "axios";
import { getAdminAccessToken } from "../services/adminAuth";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3001/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 9000,
});

apiClient.interceptors.request.use(async (config) => {
  const token = await getAdminAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use((response) => response, (error) => {
  if ([401, 403].includes(error.response?.status)) {
    window.dispatchEvent(new Event("lah-admin-access-denied"));
  }
  return Promise.reject(error);
});

export default apiClient;
