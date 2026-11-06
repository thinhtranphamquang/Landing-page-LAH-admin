export function isAccessDenied(error) {
  return [401, 403].includes(error?.response?.status ?? error?.status);
}

// A failed connectivity check must not unmount an editor with unsaved input.
// This only preserves the UI; every API operation still verifies access server-side.
export function createSessionMonitor({ verify, onVerified, onDenied, onUnavailable, onSettled }) {
  let active = true;
  let generation = 0;
  let pending = null;
  const invalidate = () => { generation++; pending = null; };
  const check = () => {
    if (!active) return Promise.resolve();
    if (pending) return pending;
    const current = generation;
    pending = Promise.resolve().then(verify).then(user => {
      if (!active || current !== generation) return;
      if (user) onVerified(user);
      else onDenied();
    }).catch(error => {
      if (!active || current !== generation) return;
      if (isAccessDenied(error)) onDenied(error);
      else onUnavailable(error);
    }).finally(() => {
      if (active && current === generation) { pending = null; onSettled(); }
    });
    return pending;
  };
  return { check, invalidate, dispose() { active = false; invalidate(); } };
}
