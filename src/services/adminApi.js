import apiClient from "../utils/apiClient";
import { createAdminApi } from "./adminApiCore.js";
export const { fetchAdminItems, createAdminItem, updateAdminItem, deleteAdminItem } = createAdminApi(apiClient);
