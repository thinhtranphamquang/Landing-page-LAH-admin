# LAH Admin

Standalone React/Vite administration console with a Vietnamese interface for content editors.
See [the user guide](HUONG_DAN_QUAN_TRI.md) and [Admin design system](ADMIN_DESIGN_SYSTEM.md).
Supabase Auth handles email/password
login, session persistence, token refresh and local-session logout. No demo login.

## Run locally

1. `npm ci`.
2. Copy `.env.example` to `.env.local` only if no local configuration exists.
3. Set `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_PUBLIC_SITE_URL` (public website links / relative image previews).
4. Start the backend on port 3001, then `npm run dev` (default Vite port 5173).
   For port 5174 on Windows: `node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5174 --strictPort`.
5. Open `/admin/login`. Backend CORS must allow the frontend origin.

Only the Supabase project URL and publishable key belong in frontend env. Never
put a database password or service-role key here. Restart Vite after env changes.

## Access control

Sign-in calls Supabase Auth, then GET backend `/api/auth/me`. Backend verifies the
session against Supabase and requires server-managed `app_metadata.role = admin`.
Neither `user_metadata.role`, a local boolean nor `local-demo-admin` grants access.
The designated administrator is `thinhtpq05@gmail.com`; its password is set by the
owner in Supabase and is not part of this repo. Email is documentation, not a
hard-coded authorization allowlist: the server-managed role decides access.

A new user must exist and be confirmed in Supabase Auth before a trusted operator
assigns admin metadata. Preserve other app_metadata fields. Do not auto-promote
users based on email from a request or expose a public role-assignment endpoint.

On reload, the console waits for server verification before rendering protected
pages. SDK session refresh supplies request tokens. Auth events, window focus and
periodic verification recheck access. Backend remains the authority on each write.
401/403 from the API closes admin access; server/network errors never enable demo
access. Logout signs out the current Supabase session; it does not sign out all
other devices. Direct Data API writes remain disabled even for signed-in admins.

## Remaining data boundaries

Modules with API mappings report save/delete errors and do not silently persist
failed server writes locally. Modules without endpoints (Home/Gallery/Newsletter)
and Profile still use local data. Mapped modules no longer load bundled/localStorage samples on API failure: they
show an error with retry. Unmapped modules use only explicit local drafts, with a
visible local-only notice. Dashboard now uses actual load states/counts and task links;
fictional orders, revenue and activity have been removed from the active UI. A working login
is not evidence that all CMS, newsletter or checkout features are connected.

## Validation

- `npm run build`
- `npm test` (22 tests: auth, registry, Store service, Vietnamese search/form validation)
- Backend `npm run test:db` (auth/me, route guards, PostgreSQL CRUD and RLS)
- Browser: signed-out deep link, legacy localStorage spoofing, wrong credentials,
  real admin login, reload and logout. Never capture passwords/tokens in logs.


## Store CRUD

Store starts empty until loaded from the API; old lah-admin-store-v2 cache is not
read or used to recover errors. Supported statuses: Live (AVAILABLE), Pre-order
(PRE_ORDER), Sold out (SOLD_OUT). No pretend stock quantity, Draft state or sales
calculation. Product form includes image URL/path, shipping/delivery note,
availability note, description paragraphs and optional href. An omitted href on
create becomes the canonical /store/product/:id path. Existing ID and detail fields
are preserved on edits; changing title does not rename the product.

Create/update/delete wait for API success. Duplicate/error responses leave the
form/data unchanged with a message. Busy requests are guarded against double
submission. Reload always fetches server data. After an edit, refresh Public Store
or open the detail page to see it; realtime push updates are not implemented.

## Friendly Admin redesign — 04/11/2026

Branch `codex/admin-friendly-ui` preserves the prior uncommitted auth/Store changes.
The active UI is in `src/components/AdminUI.jsx` and `src/styles/workspace.css`.
All module routes share Vietnamese labels, grouped navigation, consistent forms,
explicit data boundaries and responsive layouts. Store adds search/category/status
filtering and pagination; its internal enum values and API contract stay unchanged.
Editors warn before discarding unsaved input; native dialogs include keyboard focus
handling and validation moves focus to a linked error summary. Profile inputs are
part of the actual form and local-storage failures do not show success.

Build and 22 tests PASS. Browser QA used real Supabase authentication and a separate
local DB: create/reload/edit/delete, Public detail, zero price/SOLD_OUT, write/read 503,
retry, local drafts, all routes, keyboard modal navigation, and 375–1440px layouts.
Vite still reports a bundle-size advisory (~509 kB minified main JS), not a build error.
No new UI dependency; no production deployment or remote product test data.
