import test from "node:test";
import assert from "node:assert/strict";
import {
  filterItems,
  safeLink,
  validateDraft,
  mutationMessage,
} from "../src/utils/adminPresentation.js";
import { moduleConfigs } from "../src/data/adminData.js";
import { transformAdminStoreToBackend } from "../src/services/adminTransformers.js";

test("Vietnamese search without accents combines with category and status", () => {
  const rows = [
    { title: "Đĩa nhạc LAH", category: "MUSIC", status: "Live" },
    { title: "Áo thun LAH", category: "MERCH", status: "Sold out" },
  ];
  assert.deepEqual(filterItems(rows, "DIA NHAC", "Live", "MUSIC"), [rows[0]]);
  assert.equal(filterItems(rows, "lah", "Sold out", "MUSIC").length, 0);
  assert.equal(filterItems(rows, "ao thun").length, 1);
});
test("product form reports missing, invalid price and invalid links before write", () => {
  const errors = validateDraft(
    moduleConfigs.store.fields,
    {
      title: "  ",
      price: -1,
      imageUrl: "javascript:alert(1)",
      status: "Draft",
    },
    "store",
  );
  for (const key of [
    "title",
    "price",
    "imageUrl",
    "status",
    "description",
  ])
    assert.ok(errors[key]);
});
test("digital-only store form hides delivery, shipping notes and custom link", () => {
  const keys = moduleConfigs.store.fields.map((field) => field.key);
  for (const hidden of ["deliveryType", "shipsOn", "availabilityNote", "href"]) assert.ok(!keys.includes(hidden), hidden);
  assert.deepEqual(validateDraft(moduleConfigs.store.fields, {
    title: "Bản nhạc", category: "MUSIC", type: "Sheet PDF", price: "2000", status: "Live", imageUrl: "/api/media/x.png", description: "Một",
  }, "store"), {});
});
test("valid zero-price product keeps contract values and paragraphs", () => {
  const draft = {
    title: "Bản nhạc",
    category: "MUSIC",
    type: "Digital",
    deliveryType: "DIGITAL",
    price: "0",
    status: "Sold out",
    imageUrl: "/images/cover.jpg",
    shipsOn: "Nhận qua email",
    availabilityNote: "Hết hàng",
    description: ["Một", "Hai"],
    href: "",
  };
  assert.deepEqual(
    validateDraft(moduleConfigs.store.fields, draft, "store"),
    {},
  );
  const payload = transformAdminStoreToBackend(draft);
  assert.equal(payload.status, "SOLD_OUT");
  assert.equal(payload.price, 0);
  assert.deepEqual(payload.description, ["Một", "Hai"]);
});
test("preview links reject executable schemes and resolve public relative images", () => {
  assert.equal(safeLink("javascript:alert(1)", "https://lah.example"), null);
  assert.equal(safeLink("data:text/html,test", "https://lah.example"), null);
  assert.equal(
    safeLink("/cover.jpg", "https://lah.example"),
    "https://lah.example/cover.jpg",
  );
});
test("write failures are actionable Vietnamese messages without claiming local success", () => {
  assert.match(
    mutationMessage({ error: { response: { status: 409 } } }),
    /đã tồn tại/,
  );
  assert.match(
    mutationMessage({ error: { response: { status: 403 } } }),
    /không có quyền/,
  );
  assert.match(mutationMessage({ error: {} }), /Chưa thể xác nhận đã lưu/);
  assert.match(mutationMessage({ error: {} }, "delete"), /tải lại danh sách/);
  assert.equal(
    mutationMessage({ error: { response: { status: 409, data: { code: "PRODUCT_HAS_ORDERS", message: "Không thể xoá: đã có đơn." } } } }, "delete"),
    "Không thể xoá: đã có đơn.",
  );
});

test("formatDateTime shows Vietnam time, date first, with optional short and seconds forms", async () => {
  const { formatDateTime } = await import("../src/utils/adminPresentation.js");
  const value = "2026-12-04T06:32:28Z"; // 13:32:28 giờ Việt Nam
  const now = new Date("2026-12-09T00:00:00Z");
  assert.equal(formatDateTime(value, { now }), "04/12/2026 13:32");
  assert.equal(formatDateTime(value, { short: true, now }), "04/12 13:32");
  assert.equal(formatDateTime(value, { seconds: true, now }), "04/12/2026 13:32:28");
  assert.equal(formatDateTime(value, { short: true, now: new Date("2027-01-02T00:00:00Z") }), "04/12/2026 13:32");
  assert.equal(formatDateTime("2026-12-31T17:30:00Z", { now }), "01/01/2027 00:30");
  assert.equal(formatDateTime(null), "—");
  assert.equal(formatDateTime("not a date"), "—");
});
