import test from "node:test";
import assert from "node:assert/strict";

import { moduleConfigs, navItems } from "../src/data/adminData.js";
import { getAdminEndpoint } from "../src/services/adminEndpoints.js";
import { getPageFromRoute } from "../src/utils/adminRoutes.js";

test("admin content module routes resolve to their module keys", () => {
  assert.equal(getPageFromRoute("/admin/home"), "home");
  assert.equal(getPageFromRoute("/admin/gallery"), "gallery");
  assert.equal(getPageFromRoute("/admin/newsletter"), "newsletter");
});

test("missing content modules are registered in navigation", () => {
  const moduleIds = navItems.map((item) => item.id);

  assert.ok(moduleIds.includes("home"));
  assert.ok(moduleIds.includes("gallery"));
  assert.ok(moduleIds.includes("newsletter"));
});

test("content modules keep their declared editing and read-only boundaries", () => {
  assert.deepEqual(
    moduleConfigs.home.fields.map((field) => field.key),
    ["headline", "heroImage", "ctaLabel"],
  );
  assert.deepEqual(
    moduleConfigs.gallery.fields.map((field) => field.key),
    ["title", "imageUrl", "caption"],
  );
  assert.deepEqual(
    moduleConfigs.newsletter.fields.map((field) => field.key),
    ["status", "email", "firstName", "lastName", "country"],
  );

  assert.equal(moduleConfigs.newsletter.readOnly, true);
  assert.deepEqual(moduleConfigs.newsletter.initialItems, []);
  for (const key of ["home", "gallery"]) {
    assert.ok(moduleConfigs[key].storageKey);
    assert.ok(moduleConfigs[key].columns.length > 0);
    assert.ok(moduleConfigs[key].initialItems.length > 0);
  }
});

test("newsletter uses the server; unmapped modules stay local", () => {
  assert.equal(getAdminEndpoint("home"), undefined);
  assert.equal(getAdminEndpoint("gallery"), undefined);
  assert.equal(getAdminEndpoint("newsletter"), "/admin/newsletter");
  assert.equal(getAdminEndpoint("news"), "/admin/news");
});

test("orders page is routed and listed under the store group", async () => {
  const { navigation, pages } = await import("../src/data/adminUi.js");
  assert.equal(getPageFromRoute("/admin/orders"), "orders");
  assert.ok(navigation.find((group) => group.items.includes("store")).items.includes("orders"));
  assert.equal(pages.orders.title, "Đơn hàng");
});

test("menu hides unused modules but their routes still resolve", async () => {
  const { navigation, pages } = await import("../src/data/adminUi.js");
  const inMenu = navigation.flatMap((group) => group.items);
  assert.deepEqual(inMenu, ["dashboard", "news", "music", "video", "store", "orders", "newsletter", "settings"]);
  for (const key of ["home", "tour", "gallery", "profile"]) {
    assert.ok(!inMenu.includes(key), `${key} should not be in the menu`);
    assert.equal(getPageFromRoute(`/admin/${key}`), key);
  }
  assert.equal(pages.settings.title, "Hướng dẫn");
});

