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

test("missing content modules expose complete CRUD configuration", () => {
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
    ["email", "firstName", "lastName", "country"],
  );

  for (const key of ["home", "gallery", "newsletter"]) {
    assert.ok(moduleConfigs[key].storageKey);
    assert.ok(moduleConfigs[key].columns.length > 0);
    assert.ok(moduleConfigs[key].initialItems.length > 0);
  }
});

test("new content modules stay on the local fallback boundary", () => {
  assert.equal(getAdminEndpoint("home"), undefined);
  assert.equal(getAdminEndpoint("gallery"), undefined);
  assert.equal(getAdminEndpoint("newsletter"), undefined);
  assert.equal(getAdminEndpoint("news"), "/news");
});
