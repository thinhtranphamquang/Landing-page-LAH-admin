# LAH Admin

Standalone React/Vite administration console with a Vietnamese interface for content editors.

Start with [AGENTS.md](../AGENTS.md), [project context](../PROJECT_CONTEXT.md),
[current handoff](PROJECT_HANDOFF.md) and [new-device setup](NEW_DEVICE_SETUP.md).
Admin `main` triggers Production deployment. Current Production state and open
work live only in the handoff. Backend runbook: `docs/VIDEO_BACKGROUND_UPLOAD.md`.

Current scope (27 Nov): CMS News/Music/Video (Draft/Published), digital-only Store
products with private PDF, Orders (SePay/VietQR), read-only Newsletter. Teasers are
10–20 s clips compressed in the browser to MP4 ≤ 15 MiB (Chrome/Edge) and looped in
full. **Dated sections below are history**: where they mention clip start/end,
50 MiB/1–1800 s uploads, PHYSICAL products or disabled checkout, they have been
superseded.

See [the user guide](../HUONG_DAN_QUAN_TRI.md) and [Admin design system](../ADMIN_DESIGN_SYSTEM.md).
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
401/403 from the API closes admin access. A transient recheck failure preserves an
already verified editor and its unsaved input, and warns the user; it never grants
access to a session that has not been verified. Concurrent checks are coalesced;
stale results after sign-out are ignored. Backend guards still verify every API
operation. Logout signs out the current Supabase session; it does not sign out all
other devices. Direct Data API writes remain disabled even for signed-in admins.

## Remaining data boundaries

Modules with API mappings report save/delete errors and do not silently persist
failed server writes locally. Modules without endpoints (Home/Gallery)
and Profile still use local data. Mapped modules no longer load bundled/localStorage samples on API failure: they
show an error with retry. Unmapped modules use only explicit local drafts, with a
visible local-only notice. Dashboard now uses actual load states/counts and task links;
fictional orders, revenue and activity have been removed from the active UI. A working login
is not evidence that all CMS, newsletter or checkout features are connected.

## Validation

- `npm run build`
- `npm test` (latest video feature baseline: 35 tests; auth, CMS/Store, forms and video loop)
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


## Functional update — 2026-11-06

Production update: `admin.leeanhhuy.com` now has SPA routing and the correct API,
Supabase publishable settings and website URL. User confirmed production login.
Vercel project `landing-page-lah-admin` uses Production Branch `main`; FE/BE use
`release`. The old `codex/vercel-production-fix` was merged; do not merge it again.
All Vite configuration is build-time; rebuild after changes. Never add backend keys.

Approved Admin design is preserved. News/Music/Video now use protected `/admin/...`
APIs, default Draft and explicit Published. Scheduled is removed. Music cover/shop
links and video thumbnail/date round-trip through the API. PNG/JPEG/WebP uploads
(originals up to 5 MiB) are decoded and optimized in the browser to a website copy
up to 1920 px on the long edge and 512 KiB, preserving aspect ratio and leaving the
original untouched. Large images use WebP quality 0.85, with further downscaling
when needed. Upload uses private Supabase Storage through Express; private previews use
an authenticated blob URL. An image becomes public only while referenced by a
Published CMS entry. Unreferenced files are retained; media cleanup is not provided.

07 Nov media contract: Music has an optional `youtubeUrl` for View More, distinct
from required `streamUrl` and optional `shopUrl`; `platform` is a display label.
Video `videoUrl` must identify a YouTube video. Optional `teaserUrl` accepts a direct
MP4/WebM URL, including a query string. The landing loops the selected
segment as a muted native background; missing/failed teasers show the poster.
YouTube is reserved for the full-video Play modal. Clip start and end are selected
in the new Admin video editor as `teaserStartSeconds`/`teaserEndSeconds`.
The video editor supports direct resumable MP4/WebM upload (50 MiB, 1–1800s),
progress/cancel and a preview of the selected 1–60s loop. Upload is lazy-loaded
using pinned tus-js-client 4.3.1; signed upload capabilities stay in memory.
The file is not transcoded/cut; the landing seeks within the original video.
Deploy backend video registry/Storage policies before enabling these fields in Admin.
Deploy the backend field whitelist/validation before this Admin build. Existing
published URLs are retained and require editorial updates to change destinations.
Local verification for this feature (07 Nov): 35/35 tests + build; browser main
13/13 and upload edge cases 5/5 pass, including save/reload into local PostgreSQL,
multi-chunk retry, cancellation and failed verification preserving the old video.
Auth/Storage were local fixtures; this is not a live Supabase upload acceptance test.
The new private bucket and two backend migrations were applied on 08 Nov.
See the handoff for source-to-remote migration version mapping; do not reapply blindly.

Newsletter now reads the private server list through `/admin/newsletter`. It has
search/status filtering and refresh but no manual create/edit/delete controls.
Pending means waiting for email confirmation. The backend now sends a Resend
confirmation link; Active means the contact confirmed and Unsubscribed means they
cancelled. Refresh the list after an action. Campaign sending is not implemented;
Admin cannot manually activate contacts. Demo/local newsletter data is not loaded.

Store prices are whole VND (0..99,999,999). Choose DIGITAL or PHYSICAL independently
of the display type. Digital means planned PDF/email delivery; physical means
Vietnam only. Publishing a product does not enable checkout or upload a paid PDF.
Checkout is currently a server-priced cart review with payment disabled.

Build + 24 tests pass. Backend 45 local integration tests include Admin service
round-trip and newsletter privacy. Live browser checked CMS publication/upload and
newsletter reload. Main bundle advisory remains ~513 kB; no deployment this turn.
