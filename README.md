# LAH Admin — content and store console

Administration console for [leeanhhuy.com](https://www.leeanhhuy.com), the official website and digital store of the artist Lee Anh Huy. The artist's team uses it to publish news, music and videos, manage store products, and follow orders and payments. The interface is in Vietnamese for its editors.

- **Live console:** https://admin.leeanhhuy.com (admin accounts only)
- **Status:** in production since November 2026.
- **Related repos:** [public website](https://github.com/thinhtranphamquang/Landing-page-LAH-fe) · [backend API](https://github.com/thinhtranphamquang/Landing-page-LAH-be)

## Why it exists

Without a console, every content change or order question would go through a developer. The console lets non-technical editors update the website themselves, and gives the owner one place to see whether each order was paid and delivered.

## Architecture

```mermaid
flowchart LR
  E["Editor"] --> AD["Admin console<br/>React + Vite on Vercel"]
  AD -->|email + password| SA["Supabase Auth"]
  AD -->|REST /api + access token| API["Backend API"]
  AD -->|resumable upload, signed ticket| VS["Private video storage"]
```

The console never decides who is an admin. After sign-in it calls `GET /api/auth/me`; the backend verifies the Supabase token on every request and requires `app_metadata.role = "admin"`.

## Features

- **CMS:** News, Music and Video editors with Draft/Published states; nothing reaches the public site until it is published.
- **Background videos:** clips are compressed in the browser to MP4 (Mediabunny, Chrome/Edge) and uploaded with resumable TUS uploads straight to private storage using a short-lived backend ticket.
- **Store:** digital products with prices in VND, availability, cover image and a private PDF file.
- **Orders:** order list with search and status filter, payment transactions per order, a "check again" action that reconciles with the payment provider, resend of the delivery email, and a list of bank transfers that did not match any order.
- **Newsletter:** read-only subscriber view.

## Engineering notes

- **Session handling:** Supabase handles sign-in, session persistence and token refresh. Access is re-checked on auth events, window focus and on a timer; a `401`/`403` from the API closes the session, while a temporary network error keeps unsaved input and shows a warning.
- **No silent failures:** saves that fail on the server show an error; the console never pretends to save or falls back to sample data.
- **Unit tests** with `node:test` for API clients, routing, transformers, video looping and session logic.

## Tech stack

React 19 · Vite · Supabase JS · Axios · tus-js-client · Mediabunny · plain CSS · Vercel

## Project structure

```text
src/
  App.jsx            auth/session, routing and editor state
  components/        AdminUI, OrdersPage, video and file fields
  services/          API clients, auth, orders, media upload, video optimizer
  utils/             routes, API client, presentation helpers
  styles/            workspace.css
tests/               node:test suites
```

## Getting started

Requires Node.js 22 and a running backend (see the backend repo).

```bash
npm ci
cp .env.example .env.local   # VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, VITE_PUBLIC_SITE_URL
npm run dev
npm test
npm run build
```

Only the Supabase project URL and publishable key belong in frontend env. Database passwords and service-role keys never go into this repo.

## Deployment

Deployed on Vercel; the `main` branch is production (`admin.leeanhhuy.com`).

## How it was built

Built by Tran Pham Quang Thinh with AI coding agents (Claude Code, Codex): I defined the requirements, wrote task specs, and reviewed every change before merging.

Internal notes for maintainers (access control runbook, data boundaries, history) are in [docs/DEVELOPMENT_NOTES.md](docs/DEVELOPMENT_NOTES.md). Editor guide (Vietnamese): [docs/HUONG_DAN_QUAN_TRI.md](docs/HUONG_DAN_QUAN_TRI.md).
