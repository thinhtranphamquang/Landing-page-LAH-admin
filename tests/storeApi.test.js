import test from "node:test";
import assert from "node:assert/strict";
import { createAdminApi } from "../src/services/adminApiCore.js";
import { transformBackendProduct, transformAdminStoreToBackend } from "../src/services/adminTransformers.js";

test("editing store-prefixed IDs preserves identity and all detail fields", () => {
  const row = {product_id: "store-existing", category_id: "merch", title: "Old", type: "PRINT", delivery_type: "PHYSICAL", price: "12500.00",
    status: "SOLD_OUT", ships_on: "Next month", image_url: "/image.png", availability_note: "Limited", description: ["First", "Second"], href: "/store/product/store-existing"};
  const draft = transformBackendProduct(row);
  draft.title = "New title";
  const payload = transformAdminStoreToBackend(draft);
  assert.deepEqual(payload, {...row, title: "New title", price: 12500});
});
test("description editor maps paragraphs, price zero and status to API", () => {
  const payload = transformAdminStoreToBackend({title:"Release",type:"DIGITAL",deliveryType:"DIGITAL",category:"MUSIC",price:"0",status:"Pre-order",description:"First\nSecond"});
  assert.equal(payload.product_id, "release-digital");
  assert.equal(payload.price, 0);
  assert.equal(payload.status, "PRE_ORDER");
  assert.deepEqual(payload.description, ["First", "Second"]);
});
test("empty response never resurrects cached admin samples", async () => {
  const api = createAdminApi({get: async () => ({data: []})});
  assert.deepEqual((await api.fetchAdminItems("store", [{id:"sample"}])).items, []);
});
test("API outage and malformed response are errors, not cached data", async () => {
  for (const get of [async () => {throw Error("offline");}, async () => ({data: {wrong:[]}})]) {
    const result = await createAdminApi({get}).fetchAdminItems("store", [{id:"sample"}]);
    assert.equal(result.source,"error"); assert.deepEqual(result.items,[]);
  }
});
test("failed writes never report local success", async () => {
  const fail = async () => {throw {response:{status:403,data:{message:"Forbidden"}}};};
  const api=createAdminApi({post:fail,put:fail,delete:fail});
  for(const result of [await api.createAdminItem("store",{}), await api.updateAdminItem("store","id",{}),await api.deleteAdminItem("store","id")]) {
    assert.equal(result.source,"error");assert.equal(result.item,undefined);
  }
});
test("new digital product gets delivery defaults and an accent-free product page link", () => {
  const payload = transformAdminStoreToBackend({title:"Ai Ngoài Anh",type:"Sheet đàn",category:"MUSIC",price:"2000",status:"Live",imageUrl:"/api/media/a.png",description:"Một"});
  assert.equal(payload.product_id, "ai-ngoai-anh-sheet-dan");
  assert.equal(payload.delivery_type, "DIGITAL");
  assert.equal(payload.ships_on, "Instant delivery");
  assert.equal(payload.availability_note, "PDF sent by email after payment.");
  assert.equal(payload.href, "/store/product/ai-ngoai-anh-sheet-dan");
});
