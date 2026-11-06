# LAH Admin FE Instructions

Before doing any task in this repo, read:

1. `README.md`
2. `package.json`
3. `../Landing-page-LAH-fe/PROJECT_CONTEXT.md` if the sibling Public FE repo exists
4. `../Landing-page-LAH-fe/LAH_DESIGN_SYSTEM.md` if the sibling Public FE repo exists

This repo is the standalone Admin FE for LAH. Only edit this repo when the task concerns admin login, admin dashboard, admin CRUD, admin service integration, or admin-facing data management.

## Project Rules

- This repo uses React + Vite.
- Admin UI should be practical and operational, not a copy of the public artist landing page.
- It can share LAH typography and brand accents, but avoid using the public landing page's large decorative layouts for admin workflows.
- Current admin data may use local mock/localStorage behavior; when backend integration is requested, route calls through the service layer in `src/services/`.
- Keep Admin CRUD aligned with Public FE and Backend needs for `NEWS`, `MUSIC`, `VIDEO`, `STORE`, `TOUR`, `GALLERY`, `PROFILE`, and `NEWSLETTER`.
- Do not hardcode production secrets or real credentials in frontend code.
- Run `npm run build` after code changes unless the change is docs-only.

## Git Safety

- The worktree may contain unrelated user or generated changes. Do not revert them.
- Stage and commit only files relevant to the current task.
