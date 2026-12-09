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
test("transient load errors retry once; other errors do not", async () => {
  let calls = 0;
  const flaky = async () => { calls += 1; if (calls === 1) throw {code: "ECONNABORTED"}; return {data: []}; };
  assert.equal((await createAdminApi({get: flaky}).fetchAdminItems("store", [])).source, "api");
  assert.equal(calls, 2);
  calls = 0;
  const denied = async () => { calls += 1; throw {response: {status: 403}}; };
  const result = await createAdminApi({get: denied}).fetchAdminItems("store", []);
  assert.equal(result.source, "error"); assert.equal(calls, 1); assert.match(result.message, /đăng nhập/i);
  calls = 0;
  const down = async () => { calls += 1; throw {response: {status: 503}}; };
  const failed = await createAdminApi({get: down}).fetchAdminItems("store", []);
  assert.equal(calls, 2); assert.match(failed.message, /503/);
});
test("list loads bypass the browser cache shared with the public site", async () => {
  const seen = [];
  const get = async (url, config) => { seen.push(config?.params?._); return {data: []}; };
  await createAdminApi({get}).fetchAdminItems("store", []);
  assert.equal(seen.length, 1);
  assert.equal(typeof seen[0], "number");
});
