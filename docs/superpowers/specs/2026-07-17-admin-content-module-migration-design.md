# Admin Content Module Migration Design

## Context

The Public FE repository contains an uncommitted legacy Admin prototype. The standalone Admin repository already supersedes most of it with a newer UI, API integration, and local fallback behavior. Three prototype capabilities are still absent from the standalone Admin: Home, Gallery, and a functional Newsletter subscriber manager.

## Decision

Move only Home, Gallery, and Newsletter management into the standalone Admin. Remove the entire legacy Admin prototype and generated scratch files from Public FE. Keep Backend unchanged because it currently exposes no Home, Gallery, or Newsletter endpoints.

## Admin Architecture

- Add Home and Gallery to the Admin navigation and route parser.
- Replace the Newsletter placeholder with the same reusable CRUD module used by existing content areas.
- Define all three modules in `moduleConfigs` so they inherit validation, filtering, modal editing, localStorage persistence, and API fallback behavior.
- Keep these modules local-only for now. `adminApi.js` intentionally has no endpoint mapping for them, so its existing fallback path remains the persistence boundary.
- Preserve the current custom Profile editor and existing News, Music, Video, Store, and Tour behavior.

## Public FE Cleanup

- Remove Admin routes and exports from `App.jsx`, `pages/index.js`, and `utils/index.js`.
- Remove only Admin-specific CSS blocks from `global.css`; preserve landing-page work.
- Delete the untracked Admin pages, mock API services, auth helpers, and Admin seed data.
- Delete generated `.codex-run`, `.superpowers`, and `tmp_favicon_preview` files, then ignore those directories so they do not reappear in Git status.

## Testing And Verification

- Add Node tests for the module registry, navigation entries, route mapping, and local-only API fallback.
- Build the standalone Admin.
- Run the existing Public FE test suite and production build.
- Verify both repositories have only intentional changes before committing.

## Git Strategy

- Admin changes live on `codex/admin-content-modules`.
- Public FE cleanup remains on `codex/landing-fuji-kaze-polish`, where the legacy files currently exist.
- Backend receives no code or Git changes.
