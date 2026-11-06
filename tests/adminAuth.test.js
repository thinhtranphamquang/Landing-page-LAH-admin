import test from "node:test";
import assert from "node:assert/strict";
import { createAdminAuth } from "../src/services/authCore.js";

function setup({ session = { access_token: "fresh-token" }, signInError = null, verifyError = null } = {}) {
  const calls = [];
  const auth = createAdminAuth({ auth: {
    getSession: async () => ({ data: { session }, error: null }),
    signInWithPassword: async (input) => { calls.push(input); return { error: signInError }; },
    signOut: async (options) => { calls.push(options); return { error: null }; },
  } }, async (token) => {
    calls.push(token);
    if (verifyError) throw verifyError;
    return { id: "verified-admin", role: "admin" };
  });
  return { auth, calls };
}
test("sign-in trims email, preserves password and requires server verification", async () => {
  const { auth, calls } = setup();
  assert.equal((await auth.signIn({ email: " admin@example.com ", password: " pass " })).role, "admin");
  assert.deepEqual(calls, [{ email: "admin@example.com", password: " pass " }, "fresh-token"]);
});
test("wrong password never falls back to demo access", async () => {
  const { auth, calls } = setup({ signInError: new Error("Invalid credentials") });
  await assert.rejects(auth.signIn({ email: "admin@lah.local", password: "lah-admin" }), /Invalid credentials/);
  assert.equal(calls.length, 1);
});
test("unprivileged user is signed out after server denial", async () => {
  const { auth, calls } = setup({ verifyError: new Error("Forbidden") });
  await assert.rejects(auth.signIn({ email: "member@example.com", password: "private" }), /Forbidden/);
  assert.deepEqual(calls.at(-1), { scope: "local" });
});
test("server outage does not grant access", async () => {
  const { auth } = setup({ verifyError: new Error("Offline") });
  await assert.rejects(auth.verifySession(), /Offline/);
});
test("no session never authorizes from a local boolean", async () => {
  const { auth, calls } = setup({ session: null });
  assert.equal(await auth.verifySession(), null);
  assert.deepEqual(calls, []);
});
test("request token comes from refreshed SDK session", async () => {
  const { auth } = setup({ session: { access_token: "refreshed-token" } });
  assert.equal(await auth.accessToken(), "refreshed-token");
});
test("missing configuration fails closed", async () => {
  await assert.rejects(createAdminAuth(null, () => {}).verifySession(), /not configured/);
});
test("sign-out error is surfaced instead of reporting success", async () => {
  const auth = createAdminAuth({auth: {signOut: async () => ({error: new Error("Offline")})}}, () => {});
  await assert.rejects(auth.signOut(), /Offline/);
});
