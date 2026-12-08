// Orders + product PDF API for the Admin. Every failure is surfaced; there is no sample/mock fallback.
export const MAX_PDF_BYTES = 50 * 1024 * 1024;

const STATUS_LABELS = {
  PENDING_PAYMENT: "Chờ thanh toán",
  PAYMENT_INIT_FAILED: "Lỗi tạo QR",
  EXPIRED: "Hết hạn",
  PAID: "Đã thanh toán",
  FULFILLED: "Đã giao",
  NEEDS_REVIEW: "Cần kiểm tra",
  REFUNDED: "Đã hoàn tiền",
  CANCELLED: "Đã huỷ",
};
const MATCH_LABELS = {
  MATCHED: "Khớp đơn",
  SAME_PAYMENT: "Trùng giao dịch đã khớp",
  AMOUNT_MISMATCH: "Sai số tiền",
  LATE: "Trả sau hạn",
  ALREADY_PAID: "Trả lặp",
  ORDER_CLOSED: "Đơn đã đóng",
  UNKNOWN_ORDER: "Không rõ đơn",
  WRONG_ACCOUNT: "Sai tài khoản",
  DEBIT_IGNORED: "Ghi nợ",
};
export const orderStatuses = Object.keys(STATUS_LABELS);
export const paymentMethodLabel = (method) => (method === "SEPAY" ? "SePay" : "VietQR");
export const orderStatusLabel = (status) => STATUS_LABELS[status] || status;
export const matchLabel = (value) => MATCH_LABELS[value] || value;
export const formatVnd = (amount) => `${Math.round(Number(amount) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} ₫`;

const failure = (error, fallback) => ({ ok: false, message: error?.response?.data?.message || fallback });

export function createOrdersApi(apiClient) {
  const run = async (fallback, request, pick = (data) => ({ data })) => {
    try { return { ok: true, ...pick((await request()).data) }; } catch (error) { return failure(error, fallback); }
  };
  const id = (value) => encodeURIComponent(value);
  const list = (data) => {
    if (!Array.isArray(data?.items)) throw new Error("Invalid response");
    return { items: data.items, page: data.page, hasMore: !!data.hasMore };
  };
  return {
    listOrders: ({ status = "", q = "", page = 1 } = {}) =>
      run("Chưa tải được danh sách đơn hàng. Thử lại.", () => apiClient.get("/admin/orders", { params: { status, q, page } }), list),
    getOrder: (orderId) => run("Chưa tải được chi tiết đơn.", () => apiClient.get(`/admin/orders/${id(orderId)}`)),
    reconcile: (orderId) => run("Chưa kiểm tra được với cổng thanh toán. Thử lại sau.", () => apiClient.post(`/admin/orders/${id(orderId)}/reconcile`, {})),
    resendEmail: (orderId) => run("Chưa gửi lại được email.", () => apiClient.post(`/admin/orders/${id(orderId)}/resend-email`, {})),
    changeEmail: (orderId, email, note) => run("Chưa đổi được email.", () => apiClient.post(`/admin/orders/${id(orderId)}/customer-email`, { email, note })),
    resolve: (orderId, to, note) => run("Chưa cập nhật được đơn.", () => apiClient.post(`/admin/orders/${id(orderId)}/resolve`, { to, note })),
    listUnmatched: () => run("Chưa tải được giao dịch chưa khớp.", () => apiClient.get("/admin/orders/transactions"), (data) => {
      if (!Array.isArray(data?.items)) throw new Error("Invalid response");
      return { items: data.items };
    }),
    listProductFiles: () => run("Chưa tải được danh sách file PDF.", () => apiClient.get("/admin/store-files/products"), (data) => {
      if (!Array.isArray(data?.items)) throw new Error("Invalid response");
      return { productIds: new Set(data.items.filter((item) => item.fileName).map((item) => item.productId)) };
    }),
    getProductFile: (productId) => run("Chưa tải được file sản phẩm.", () => apiClient.get(`/admin/store-files/products/${id(productId)}`)),
    saveProductFile: (productId, asset) => run("Chưa lưu được file sản phẩm.", () => apiClient.put(`/admin/store-files/products/${id(productId)}`, asset)),
    async uploadPdf(file, fetcher = fetch) {
      if (file?.type !== "application/pdf" || !(file.size > 0) || file.size > MAX_PDF_BYTES) return { ok: false, message: "Chọn file PDF tối đa 50 MB." };
      const ticket = await run("Chưa tải file lên được.", () => apiClient.post("/admin/store-files/uploads", { size: file.size, contentType: "application/pdf" }));
      if (!ticket.ok) return ticket;
      try {
        const response = await fetcher(ticket.data.uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": "application/pdf", "x-upsert": "false" } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return { ok: true, fileName: ticket.data.name };
      } catch {
        return { ok: false, message: "Chưa tải file lên được. Kiểm tra kết nối và thử lại." };
      }
    },
  };
}
