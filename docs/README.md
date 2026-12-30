# Documentation

| Document | Description |
|----------|-------------|
| **[CRM_DOCUMENTATION.md](./CRM_DOCUMENTATION.md)** | **Frontend-only** CRM doc: stack, folders, auth/permissions, **feature/functionality overview**, dashboards, and **API path reference** from `src/api/endpoints.js`. |

Start here: [`CRM_DOCUMENTATION.md`](./CRM_DOCUMENTATION.md)

### Open as a URL (styled HTML)

| Environment | URL |
|-------------|-----|
| **Local (dev)** | With `npm start` running: **http://localhost:3000/crm-documentation.html** |
| **Production** | After `npm run build` + deploy: **https://your-domain.com/crm-documentation.html** |

1. Run `npm start` (local) or deploy the build (production).
2. Open the URL above in your browser.
3. After editing `docs/CRM_DOCUMENTATION.md`, run **`npm run docs:sync`** so `public/crm-documentation.md` updates (the HTML page loads that file).

Static files: `public/crm-documentation.html` + `public/crm-documentation.md` (both are included in `npm run build`).
