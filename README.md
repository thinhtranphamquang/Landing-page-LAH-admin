# LAH Admin

Standalone admin console for the LAH landing page and store ecosystem.

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Routes

- `/admin`
- `/admin/login`
- `/admin/music`
- `/admin/news`
- `/admin/video`
- `/admin/store`
- `/admin/tour`

## Demo Login

```text
Email: admin@lah.local
Password: lah-admin
```

## Data

The current admin build persists CRUD changes in browser `localStorage` per content module. To make changes appear on the public landing page across deployments, connect both apps to the same backend API via `VITE_API_URL`.
