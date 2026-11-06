# Admin Content Module Migration Implementation Plan

**Goal:** Consolidate Home, Gallery, and Newsletter management in the standalone Admin and remove the obsolete Admin prototype from Public FE.

**Architecture:** Extend the standalone Admin's data-driven CRUD registry. Keep the new modules on the existing local fallback path until Backend endpoints are designed separately.

**Tech Stack:** React 19, Vite 8, Node test runner, Axios, localStorage.

---

### Task 1: Make module routing testable

**Files:**
- Create: `src/utils/adminRoutes.js`
- Create: `tests/adminModules.test.js`
- Modify: `src/App.jsx`

1. Add failing tests for Home, Gallery, and Newsletter routes.
2. Extract the route parser from `App.jsx` into `adminRoutes.js`.
3. Export the parser and make the tests pass.

### Task 2: Add the missing module definitions

**Files:**
- Modify: `src/data/adminData.js`
- Modify: `tests/adminModules.test.js`

1. Add failing assertions for navigation and required field definitions.
2. Add Home, Gallery, and Newsletter entries to `navItems` and `moduleConfigs`.
3. Verify storage keys, columns, and fields are complete.

### Task 3: Connect the modules to the reusable CRUD page

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/services/adminApi.js`
- Modify: `tests/adminModules.test.js`

1. Assert the new modules have no Backend endpoint mapping.
2. Render them through the existing generic module page.
3. Verify create/update/delete use the local fallback contract.

### Task 4: Remove the Public FE prototype safely

**Files:**
- Modify: `Landing-page-LAH-fe/src/App.jsx`
- Modify: `Landing-page-LAH-fe/src/pages/index.js`
- Modify: `Landing-page-LAH-fe/src/styles/global.css`
- Modify: `Landing-page-LAH-fe/src/utils/index.js`
- Modify: `Landing-page-LAH-fe/.gitignore`
- Delete: legacy Admin pages, services, utilities, and generated files

1. Remove only Admin-related imports, routes, exports, and CSS.
2. Delete the untracked prototype implementation.
3. Delete generated artifacts and add directory ignores.
4. Confirm no Admin imports remain in Public FE.

### Task 5: Verify, commit, and publish

1. Run Admin tests and `npm run build`.
2. Run Public FE tests and `npm run build`.
3. Run `git diff --check` and inspect status in both repos.
4. Commit Admin and Public FE changes separately.
5. Push both feature branches and report commit hashes.
