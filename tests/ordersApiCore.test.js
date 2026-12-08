import test from "node:test";
import assert from "node:assert/strict";
import { createOrdersApi, orderStatusLabel, formatVnd } from "../src/services/ordersApiCore.js";

const rec = (impl) => {
  const calls = [];
  const handler = (method) => async (url, body, config) => { calls.push({ method, url, body, config }); return impl(method, url, body); };
  return { calls, client: { get: (url, config) => handler("get")(url, undefined, config), post: handler("post"), put: handler("put") } };
};

test("listOrders sends filters and returns API items; malformed responses are errors", async () => {
  const { calls, client } = rec(() => ({ data: { items: [{ id: "1" }], page: 2, hasMore: false } }));
  const result = await createOrdersApi(client).listOrders({ status: "NEEDS_REVIEW", q: "LAH1", page: 2 });
  assert.deepEqual(result, { ok: true, items: [{ id: "1" }], page: 2, hasMore: false });
  assert.deepEqual(calls[0].config, { params: { status: "NEEDS_REVIEW", q: "LAH1", page: 2 } });
  const bad = await createOrdersApi(rec(() => ({ data: { wrong: [] } })).client).listOrders({});
  assert.equal(bad.ok, false);
});

test("ordersApiCore surfaces API errors, no mock fallback", async () => {
  const fail = rec(() => { throw { response: { status: 409, data: { message: "Chỉ xử lý đơn đang ở trạng thái Cần kiểm tra." } } }; });
  const api = createOrdersApi(fail.client);
  for (const result of [await api.listOrders({}), await api.getOrder("id"), await api.reconcile("id"), await api.resendEmail("id"),
    await api.resolve("id", "PAID", "note"), await api.listUnmatched(), await api.getProductFile("p"), await api.saveProductFile("p", { fileName: null, youtubeUrl: null })]) {
    assert.equal(result.ok, false);
    assert.equal(result.items, undefined);
    assert.ok(result.message);
  }
  assert.equal((await api.resolve("id", "PAID", "note")).message, "Chỉ xử lý đơn đang ở trạng thái Cần kiểm tra.");
});

test("actions hit the documented endpoints", async () => {
  const { calls, client } = rec(() => ({ data: { status: "PAID", queued: true } }));
  const api = createOrdersApi(client);
  await api.reconcile("a b"); await api.resendEmail("x"); await api.resolve("x", "REFUNDED", "Refunded");
  await api.saveProductFile("p/1", { fileName: "f.pdf", youtubeUrl: null });
  assert.deepEqual(calls.map(c => [c.method, c.url]), [["post", "/admin/orders/a%20b/reconcile"], ["post", "/admin/orders/x/resend-email"],
    ["post", "/admin/orders/x/resolve"], ["put", "/admin/store-files/products/p%2F1"]]);
  assert.deepEqual(calls[2].body, { to: "REFUNDED", note: "Refunded" });
});

test("changeEmail posts the new address and note, and surfaces the server message", async () => {
  const { calls, client } = rec(() => ({ data: { queued: true } }));
  assert.equal((await createOrdersApi(client).changeEmail("a/b", "new@example.com", "typo")).ok, true);
  assert.deepEqual([calls[0].method, calls[0].url, calls[0].body], ["post", "/admin/orders/a%2Fb/customer-email", { email: "new@example.com", note: "typo" }]);
  const failing = createOrdersApi({ post: async () => { throw { response: { data: { message: "Email mới trùng email hiện tại." } } }; } });
  assert.deepEqual(await failing.changeEmail("x", "a@b.co", "note"), { ok: false, message: "Email mới trùng email hiện tại." });
});

test("uploadPdf rejects non-PDF or oversize files before any request, then PUTs to the signed URL", async () => {
  const { calls, client } = rec(() => ({ data: { name: "abc.pdf", uploadUrl: "https://storage.example/upload?token=t" } }));
  const api = createOrdersApi(client);
  const puts = [];
  const fetcher = async (url, init) => { puts.push({ url, init }); return { ok: true, status: 200 }; };
  for (const file of [{ type: "image/png", size: 10, name: "a.png" }, { type: "application/pdf", size: 51 * 1024 * 1024, name: "a.pdf" }, { type: "application/pdf", size: 0, name: "a.pdf" }]) {
    assert.equal((await api.uploadPdf(file, fetcher)).ok, false);
  }
  assert.equal(calls.length, 0);
  const file = { type: "application/pdf", size: 1234, name: "book.pdf" };
  const result = await api.uploadPdf(file, fetcher);
  assert.deepEqual(result, { ok: true, fileName: "abc.pdf" });
  assert.deepEqual(calls[0].body, { size: 1234, contentType: "application/pdf" });
  assert.equal(puts[0].url, "https://storage.example/upload?token=t");
  assert.equal(puts[0].init.method, "PUT"); assert.equal(puts[0].init.body, file);
  assert.equal(puts[0].init.headers["Content-Type"], "application/pdf");
  const failed = await createOrdersApi(client).uploadPdf(file, async () => ({ ok: false, status: 400 }));
  assert.equal(failed.ok, false);
});

test("status labels are Vietnamese and amounts are whole VND", () => {
  assert.equal(orderStatusLabel("NEEDS_REVIEW"), "Cần kiểm tra");
  assert.equal(orderStatusLabel("FULFILLED"), "Đã giao");
  assert.equal(orderStatusLabel("UNKNOWN"), "UNKNOWN");
  assert.equal(formatVnd(1234567), "1.234.567 ₫");
});

test("sepay: payment method labels", async () => {
  const { paymentMethodLabel } = await import("../src/services/ordersApiCore.js");
  assert.equal(paymentMethodLabel("SEPAY"), "SePay");
  assert.equal(paymentMethodLabel("VIETQR"), "VietQR");
  assert.equal(paymentMethodLabel(undefined), "VietQR");
});
test("listProductFiles returns the ids of products that have a delivery PDF", async () => {
  const calls = [];
  const api = createOrdersApi({ get: async (endpoint) => { calls.push(endpoint); return { data: { items: [{ productId: "a", fileName: "x.pdf" }, { productId: "b", fileName: null }] } }; } });
  const result = await api.listProductFiles();
  assert.equal(result.ok, true);
  assert.deepEqual([...result.productIds], ["a"]);
  assert.deepEqual(calls, ["/admin/store-files/products"]);
  const failed = await createOrdersApi({ get: async () => ({ data: { wrong: [] } }) }).listProductFiles();
  assert.equal(failed.ok, false);
});
