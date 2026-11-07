import test from "node:test";
import assert from "node:assert/strict";
import { createSessionMonitor } from "../src/services/sessionMonitor.js";

function setup(verify) {
  const state = { user: null, unavailable: 0, settled: 0 };
  const monitor = createSessionMonitor({ verify,
    onVerified: user => { state.user = user; },
    onDenied: () => { state.user = null; },
    onUnavailable: () => { state.unavailable++; },
    onSettled: () => { state.settled++; },
  });
  return { state, monitor };
}
test("transient rechecks preserve an already verified session without authorizing a new one", async () => {
  for (const error of [new Error("Network Error"), { code: "ECONNABORTED" }, { response: { status: 503 } }]) {
    let fail = true;
    const user = { id: "verified-admin" };
    const { state, monitor } = setup(async () => { if (fail) throw error; return user; });
    await monitor.check(); assert.equal(state.user, null);
    fail = false; await monitor.check(); assert.equal(state.user, user);
    fail = true; await monitor.check(); assert.equal(state.user, user);
    assert.equal(state.unavailable, 2);
    fail = false; await monitor.check(); assert.equal(state.user, user);
  }
});
test("confirmed denial and missing session close access", async () => {
  for (const outcome of [null, { response: { status: 401 } }, { response: { status: 403 } }, { status: 401 }]) {
    let valid = true;
    const { state, monitor } = setup(async () => { if (valid) return { id: "admin" }; if (outcome) throw outcome; return null; });
    await monitor.check(); valid = false; await monitor.check();
    assert.equal(state.user, null); assert.equal(state.unavailable, 0);
  }
});
test("focus and auth events share a pending verification", async () => {
  let resolve, calls = 0;
  const { state, monitor } = setup(() => { calls++; return new Promise(r => { resolve = r; }); });
  const first = monitor.check(), second = monitor.check();
  assert.equal(first, second); await Promise.resolve(); assert.equal(calls, 1);
  resolve({ id: "admin" }); await first; assert.equal(state.settled, 1);
});
test("late verification cannot restore access after sign-out or unmount", async () => {
  for (const action of ["invalidate", "dispose"]) {
    let resolve;
    const { state, monitor } = setup(() => new Promise(r => { resolve = r; }));
    const request = monitor.check(); await Promise.resolve(); monitor[action]();
    resolve({ id: "stale-admin" }); await request;
    assert.equal(state.user, null); assert.equal(state.settled, 0);
  }
});
