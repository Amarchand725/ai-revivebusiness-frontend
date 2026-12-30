# RevivePay CRM — Frontend documentation

This document describes **only the frontend** (`revivepay-dashboard-frontend`): stack, layout, auth/permissions, **application functionality**, dashboards, and **API path constants** from `src/api/endpoints.js`.

---

## 1. Product overview

| Item | Description |
|------|-------------|
| **App** | React SPA: merchants/DBAs, leads, teams, users, permissions, meetings, e-sign contracts, agent call reports (daily summary), dashboards by role |
| **Auth** | JWT in `localStorage`, Redux `authSlice`, `ProtectedRoute`, `useAuth` / `<Can>` |
| **UI** | MUI v5, Chart.js, Tailwind (where used) |
| **State** | Redux Toolkit — `src/store/slices/*` |
| **HTTP** | Axios — `src/api/config.js`; paths — `src/api/endpoints.js` |

---

## 2. Repository layout

```
src/
├── api/                 # Axios + endpoint constants (endpoints.js)
├── components/          # Shared UI, layout, permissions
├── hooks/               # useAuth, etc.
├── navigations/         # routes.jsx, sidebarConfig.jsx, path.jsx
├── pages/               # Screens
├── store/               # Redux slices
└── utils/
```

| File / area | Role |
|-------------|------|
| `navigations/routes.jsx` | React Router routes + route-level permissions |
| `navigations/sidebarConfig.jsx` | Sidebar + item permissions |
| `navigations/path.jsx` | Path string constants |
| `api/endpoints.js` | **Single source of truth** for backend path strings used by the app |
| `components/permissions/Can.jsx` | Show/hide UI by permission |
| `components/ProtectedRoute.jsx` | Auth + optional permission gate |

---

## 3. Run & environment

| Script | Command |
|--------|---------|
| Dev | `npm start` |
| Build | `npm run build` |

- `REACT_APP_APPLICATION_MODE` — e.g. `development` vs production  
- `REACT_APP_DEVELOPMENT_BASE_API_URL` / `REACT_APP_PRODUCTION_BASE_API_URL` — API base URL prepended to paths below  

`package.json` may define a **proxy** for local dev.

---

## 4. Permissions (frontend)

- Stored permissions are **normalized** in Redux (lowercase; spaces/underscores → hyphens).
- Use `useAuth().hasPermission(...)` and `<Can permission="...">` with names your API returns (aliases exist for some agent-call-report names).
- **`super-admin`** bypasses permission checks.

---

## 5. Role-based dashboards (UI)

| Role (example) | Component / behaviour |
|----------------|------------------------|
| Admin | `AdminDashboard` |
| Closer | `CloserDashboard` |
| Lead Gen | `LeadGenDashboard` — `total_leads`, `leads_by_status` |
| Sales Lead | Same + **Meetings** counts from API |
| Other | `DefaultDashboard` or standard pages |

Dashboard data is loaded via thunks in `src/store/slices/dashboardSlice.js` using paths from **`DASHBOARD`** (and related) in `endpoints.js`.

---

## 6. Application functionality (what the frontend does)

Below is a **functional** map of features: what users can do in the UI. Routes and menu visibility depend on **permissions** (see `routes.jsx` and `sidebarConfig.jsx`). Paths are the main React routes.

### 6.1 Auth & account

| Feature | Route(s) | Behaviour |
|---------|----------|-----------|
| Login / Register | `/login`, `/register` | Authenticate; token stored for API calls. |
| Profile | `/profile` | View/update user profile (authenticated). |
| Logout | Navbar / auth flow | Clears session and redirects to login. |

### 6.2 Dashboard

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Home dashboard | `/dashboard` | **Admin:** teams/closers metrics, meetings summary, agent call report tables, leads by country, monthly sales, date/team filters (no activity log on dashboard — see Reports → Recent Activities). **Closer:** personal KPIs, charts, date filter. **Lead Gen / Sales Lead:** lead counts by status, date filter; Sales Lead also meetings cards. **Others:** DBA-focused summary cards. |

### 6.3 DBA / merchants

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Add merchant | `/create-merchant` | New DBA / merchant application flow. |
| Underwriting | `/in-underwriting` | List applications in underwriting. |
| Merchant accounts | `/merchants/accounts` | Accounts listing. |
| Equipments | `/merchants/equipments` | Equipment tied to merchants. |
| Pending / Complete | `/pending`, `/complete` | Pipeline views for DBAs. |
| View merchant | `/view-merchant` | Detail view for a merchant/DBA. |
| Sales applications | `/sales-dba` | Sales-side DBA listing. |

### 6.4 Leads

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Lead list | `/leads` | Search, list, navigate to detail/edit. |
| Add / edit lead | `/leads/create`, `/leads/edit/:id` | Form workflow (assignees, source, etc.). |
| Lead detail | `/leads/view/:id` | Read-only detail + follow-ups. |

### 6.5 Meetings

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Calendar / list | `/meetings/calendar` | Meetings overview (calendar-style UI). |
| Add meeting | `/meetings/create` | Schedule new meeting. |
| Edit / view | `/meetings/edit/:id`, `/meetings/view/:id` | Update or read meeting. |

### 6.6 Agent daily summary (call reports)

| Feature | Route | Behaviour |
|---------|-------|-----------|
| List | `/daily-summary` | Table of agent call reports; search, date filters, assign-number filter, pagination; actions menu (view/edit/delete). |
| Add | `/daily-summary/create` | New daily summary entry. |
| Edit / view | `/daily-summary/edit/:id`, `/daily-summary/view/:id` | Update or read-only. |
| **Import Excel** | (from list page) | Upload file to `POST /agent-call-reports/import` (multipart `file`). |

### 6.7 Reports (read-only analytics pages)

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Calls counter summary | `/calls-counter-summary` | Report tables for call counters (e.g. lead gen / closer columns). |
| Leads comments report | `/leads-report` | Leads/follow-up comments report with search & pagination. |
| Recent Activities | `/reports/recent-activities` | Full activity log (same data as former dashboard widget): search, pagination (10–100 rows), view log. Permission: `log-activity-view`. Sidebar: **Reports → Recent Activities**. |

### 6.8 E-signature contracts

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Contracts list | `/contracts` | List e-sign contracts; **search**, **pagination**; row menu: history, resend, open/download by status; optional create flow (if enabled in UI). |

### 6.9 Users & teams

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Users list | `/users-list` | Users table; search name/email, filter by role, pagination, actions (view/edit/delete). |
| Add / edit / view user | `/create-user` | User form (`?edit_id=`, `?view=` query params). |
| Teams list | `/teams-lists` | Teams listing with pagination. |
| Add team | `/create-team` | New team + members. |

### 6.10 Issues (support)

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Issues list | `/issues` | Support/issue tickets list. |
| Issue detail | `/issues/view/:id` | Single issue view. |

### 6.11 Roles & permissions (admin)

| Feature | Route | Behaviour |
|---------|-------|-----------|
| Roles & permissions | `/permission/role` | Manage roles and attach permissions. |
| User access / direct permissions | `/permissions/assign` | Assign permissions to users. |

### 6.12 Activity logs

| Feature | Route | Behaviour |
|---------|-------|-----------|
| View activity log | `/view-log/:id` | Detail for a single activity log entry (e.g. from dashboard “recent activities”). |

### 6.13 Global UI patterns (used across modules)

- **Protected routes:** Unauthenticated users redirect to login; missing permission shows an error instead of the page.  
- **`<Can>`:** Hides buttons/menus when the user lacks a permission.  
- **Sidebar:** Built from `sidebarConfig.jsx`; items hidden if the user lacks the item’s permission.  
- **Tables:** Many lists use MUI `Table` + `TablePagination`, search fields, and filters.  
- **Feedback:** `react-toastify` toasts; SweetAlert for destructive confirms.  
- **State:** Feature data often loaded via Redux thunks; auth/user in `auth` slice.

---

## 7. API path reference (`src/api/endpoints.js`)

All paths are **relative to the API base URL**. Methods are whatever the calling code uses (`api.get`, `api.post`, etc.); this table lists **paths only** as defined in code.

### AUTH

| Constant | Path |
|----------|------|
| `PROFILE` | `/auth/profile` |
| `LOGIN` | `/auth/login` |
| `LOGOUT` | `/auth/logout` |
| `PROFILE_UPDATE` | `/auth/profile-update` |
| `FORGOT_PASSWORD` | `/auth/forgot-password` |
| `RESET_PASSWORD` | `/auth/reset-password` |
| `MEETINGS` | `/auth/meetings` |

### USERS

| Constant | Path |
|----------|------|
| `LIST` | `/users` |
| `BY_ID(id)` | `/users/{id}` |
| `BY_ROLE(role)` | `/users/by-role?role={role}` |
| `DIRECT_PERMISSIONS(userId)` | `/users/{userId}/direct-permissions` |

### ROLES

| Constant | Path |
|----------|------|
| `LIST` | `/roles` |
| `BY_ID(roleId)` | `/roles/{roleId}` |

### PERMISSIONS

| Constant | Path |
|----------|------|
| `LIST` | `/permissions?paginate=0` |

### STATUSES

| Constant | Path |
|----------|------|
| `LIST` | `/statuses` |
| `BY_MODEL(model)` | `statuses?conditions[model]={model}` |

### NOTIFICATIONS

| Constant | Path |
|----------|------|
| `UNREAD` | `/notifications/unread` |
| `BY_ID(id)` | `/notifications/{id}` |
| `MARK_ALL_READ` | `/notifications/mark-all-read` |

### DBAS

| Constant | Path |
|----------|------|
| `LIST` | `/dbas` |
| `BY_ID(id)` | `/dbas/{id}` |
| `PROCESS_STATUS(id)` | `/dbas/{id}/process-status` |
| `STATUS(id)` | `/dbas/{id}/status` |
| `REASSIGN(id)` | `/dbas/{id}/reassign` |

### LEADS

| Constant | Path |
|----------|------|
| `LIST` | `/leads` |
| `BY_ID(id)` | `/leads/{id}` |
| `IMPORT` | `/leads/import` |
| `UPDATE_STATUS(id)` | `/leads/{id}/update-status` |
| `ASSIGN_USER(id)` | `/leads/{id}/assign-user` |
| `ASSIGNED_USERS(id)` | `/leads/{id}/assigned-users` |
| `DOWNLOAD` | `/leads/download` |

### SHAREABLE_LINKS

| Constant | Path |
|----------|------|
| `CREATE` | `/shareable-links` |

### ISSUES

| Constant | Path |
|----------|------|
| `LIST` | `/issues` |
| `BY_ID(id)` | `/issues/{id}` |
| `CREATE` | `/issues` |
| `UPDATE_STATUS(id)` | `/issues/{id}/update-status` |
| `ASSIGN_USER(id)` | `/issues/{id}/assign-user` |
| `ASSIGNED_USERS(id)` | `/issues/{id}/assigned-users` |

### TEAMS

| Constant | Path |
|----------|------|
| `BASE` | `/teams` |
| `LIST` | `/teams?relations[0]=members&relations[1]=status` |
| `BY_ID(id)` | `/teams/{id}` |

### PROSPECTS

| Constant | Path |
|----------|------|
| `LIST` | `/prospects` |
| `BY_ID(id)` | `/prospects/{id}` |
| `CONVERT(id)` | `/prospects/{id}/convert` |
| `STATS` | `/prospects/stats` |
| `SEARCH` | `/prospects/search` |

### MEETINGS

| Constant | Path |
|----------|------|
| `LIST` | `/meetings` |
| `BY_ID(id)` | `/meetings/{id}` |
| `UPDATE_STATUS(id)` | `/meetings/{id}/update-status` |

### DASHBOARD

> **Note:** `TOTAL` is `/dashboards` in `endpoints.js`. Some comments in `dashboardSlice.js` / `Dashboard.jsx` still say `/dashboards/total` — if your backend expects `/dashboards/total`, update `DASHBOARD.TOTAL` in code to match.

| Constant | Path |
|----------|------|
| `TOTAL` | `/dashboards` |
| `ADMIN` | `/dashboards/admin` |
| `CLOSER` | `/dashboards/closer` |
| `CALLS_COUNTER_SUMMARY` | `/reports/calls_counter_summary` |
| `LEADS_COMMENTS` | `/reports/leads_comments` |

### ACTIVITY_LOGS

| Constant | Path |
|----------|------|
| `LIST` | `/activity-logs` |
| `BY_ID(id)` | `/activity-logs/{id}` |

### ATTACHMENTS

| Constant | Path |
|----------|------|
| `LIST` | `/attachments` |
| `BY_ID(id)` | `/attachments/{id}` |
| `DOWNLOAD(id)` | `/attachments/{id}/download` |
| `DOWNLOAD_BY_PATH` | `/attachments/download` |

### LOOKUP

| Constant | Path |
|----------|------|
| `COUNTRIES` | `/countries` |
| `COUNTRY_BY_ID(id)` | `/countries/{id}` |
| `ATTRIBUTE_TYPES` | `/attribute-types` |
| `EQUIPMENT_TYPES` | `/equipment-types` |
| `EQUIPMENT_MODELS` | `/equipment-models` |
| `MANUFACTURERS` | `/manufacturers` |
| `BANKRUPT_TYPES` | `/bankrupt-types` |
| `SOURCES` | `/sources` |
| `BRANDS` | `/brands` |

### Equipments

| Constant | Path |
|----------|------|
| `LIST` | `/equipments` |
| `GETEQUIPMENTDBA()` | `/equipments/merchant-equipments` |
| `BY_ID(id)` | `/equipments/{id}` |
| `STATUS(id)` | `/equipments/{id}/status` |
| `EQUIPMENT_LOGS(id)` | `/equipments/{id}/equipment-logs` |

### E_SIGN_TEMPLATES

| Constant | Path |
|----------|------|
| `LIST` | `/e-sign-templates?relations[0]=status&relations[1]=author` |

### DAILY_SUMMARY (agent call reports)

| Constant | Path |
|----------|------|
| `LIST` | `/agent-call-reports` |
| `CREATE` | `/agent-call-reports` |
| `BY_ID(id)` | `/agent-call-reports/{id}` |
| `IMPORT` | `/agent-call-reports/import` |

### E_SIGN_CONTRACTS

| Constant | Path |
|----------|------|
| `LIST` | `/e-sign-contracts` |
| `CREATE` | `/e-sign-contracts` |
| `BY_ID(id)` | `/e-sign-contracts/{id}` |
| `RESEND(contractId, signerApiId)` | `/e-sign-contracts/{contractId}/resend_sign_request?signer_api_id=…` (query if id passed) |
| `DOWNLOAD(id, signPageUrl)` | `/e-sign-contracts/{id}/download?sign_page_url=…` (if url passed) |
| `SIGN_URL(id)` | `/e-sign-contracts/{id}/sign-url` |

---

## 8. Inline API calls (not in `endpoints.js`)

Some slices call paths as string literals (e.g. `/activity-logs` with query params). For a full picture of HTTP usage, search the repo:

```bash
rg "api\.(get|post|put|patch|delete)\\(" src
```

---

## 9. Maintenance (frontend)

- New **screen**: `routes.jsx`, `sidebarConfig.jsx` (if menu), `path.jsx`, permissions as needed.  
- New **API path**: add to `endpoints.js` and use from slices/components (avoid hardcoding duplicates).  

---

## 10. Key files

| Purpose | Path |
|---------|------|
| Routes | `src/navigations/routes.jsx` |
| Sidebar | `src/navigations/sidebarConfig.jsx` |
| Endpoints | `src/api/endpoints.js` |
| Axios | `src/api/config.js` |
| Auth slice | `src/store/slices/authSlice.js` |
| Auth hook | `src/hooks/useAuth.js` |

---

*Generated from the frontend repo; API path tables mirror `src/api/endpoints.js`.*
