import apiClient from "../utils/apiClient";
import { createOrdersApi } from "./ordersApiCore.js";
export const ordersApi = createOrdersApi(apiClient);
