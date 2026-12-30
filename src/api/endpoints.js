/**
 * Centralized API endpoints - single source of truth for all API paths.
 * Use these constants instead of hardcoded strings for easier maintenance.
 */

// Auth
export const AUTH = {
  PROFILE: "/auth/profile",
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  PROFILE_UPDATE: "/auth/profile-update",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
  MEETINGS: "/auth/meetings",
  /** multipart form field: onesignal_player_id (OneSignal push subscription id) */
  SAVE_PLAYER_ID: "/auth/save-player-id",
};

// Users
export const USERS = {
  LIST: "/users",
  BY_ID: (id) => `/users/${id}`,
  BY_ROLE: (role) => `/users/by-role?role=${role}`,
  DIRECT_PERMISSIONS: (userId) => `/users/${userId}/direct-permissions`,
  IMPERSONATE: (id) => `/users/${id}/impersonate`,
  IMPERSONATE_LEAVE: "/users/impersonate/leave",
};

// Customers — multipart form-data create/update
export const CUSTOMERS = {
  LIST: "/customers",
  BY_ID: (id) => `/customers/${id}`,
};

// Roles
export const ROLES = {
  LIST: "/roles",
  BY_ID: (roleId) => `/roles/${roleId}`,
};

// Permissions
export const PERMISSIONS = {
  LIST: "/permissions?paginate=0",
};

// Statuses
export const STATUSES = {
  LIST: "/statuses",
  BY_MODEL: (model) => `statuses?conditions[model]=${model}`,
};

// Notifications
export const NOTIFICATIONS = {
  LIST: "/notifications",
  UNREAD: "/notifications/unread",
  BY_ID: (id) => `/notifications/${id}`,
  MARK_ALL_READ: "/notifications/mark-all-read",
};

// DBAs / Merchants
export const DBAS = {
  LIST: "/dbas",
  BY_ID: (id) => `/dbas/${id}`,
  PROCESS_STATUS: (id) => `/dbas/${id}/process-status`,
  STATUS: (id) => `/dbas/${id}/status`,
  REASSIGN: (id) => `/dbas/${id}/reassign`,
};

// Leads
export const LEADS = {
  LIST: "/leads",
  BY_ID: (id) => `/leads/${id}`,
  IMPORT: "/leads/import",
  UPDATE_STATUS: (id) => `/leads/${id}/update-status`,
  ASSIGN_USER: (id) => `/leads/${id}/assign-user`,
  ASSIGNED_USERS: (id) => `/leads/${id}/assigned-users`,
  DOWNLOAD: "/leads/download",
};

// Shareable links
export const SHAREABLE_LINKS = {
  CREATE: "/shareable-links",
};

// Issues
export const ISSUES = {
  LIST: "/issues",
  BY_ID: (id) => `/issues/${id}`,
  CREATE: "/issues",
  UPDATE_STATUS: (id) => `/issues/${id}/update-status`,
  ASSIGN_USER: (id) => `/issues/${id}/assign-user`,
  ASSIGNED_USERS: (id) => `/issues/${id}/assigned-users`,
};

// Teams
export const TEAMS = {
  BASE: "/teams",
  LIST: "/teams?relations[0]=members&relations[1]=status",
  BY_ID: (id) => `/teams/${id}`,
};

// Prospects
// (removed — unused in UI; restore when prospects feature ships)

// Meetings
export const MEETINGS = {
  LIST: "/meetings",
  BY_ID: (id) => `/meetings/${id}`,
  UPDATE_STATUS: (id) => `/meetings/${id}/update-status`,
};

/** Call recordings — POST multipart (create metadata and/or upload file per backend contract) */
export const CALL_RECORDS = {
  LIST: "/call-records",
  CREATE: "/call-records",
  BY_ID: (id) => `/call-records/${id}`,
};

// Dashboard
export const DASHBOARD = {
  TOTAL: "/dashboards",
  /** GET /dashboards/calls_counter_summary?date_from=&date_to=&team_id= */
  CALLS_COUNTER_SUMMARY: "/reports/calls_counter_summary",
  /** GET /dashboards/leads_comments */
  LEADS_COMMENTS: "/reports/leads_comments",
};

// Activity logs
export const ACTIVITY_LOGS = {
  LIST: "/activity-logs",
  BY_ID: (id) => `/activity-logs/${id}`,
};

// Attachments / Documents
export const ATTACHMENTS = {
  LIST: "/attachments",
  BY_ID: (id) => `/attachments/${id}`,
  DOWNLOAD_BY_PATH: "/attachments/download",
};

// Lookup / Reference data
export const LOOKUP = {
  COUNTRIES: "/countries",
  COUNTRY_BY_ID: (id) => `/countries/${id}`,
  ATTRIBUTE_TYPES: "/attribute-types",
  EQUIPMENT_TYPES: "/equipment-types",
  EQUIPMENT_MODELS: "/equipment-models",
  MANUFACTURERS: "/manufacturers",
  BANKRUPT_TYPES: "/bankrupt-types",
  SOURCES: "/sources",
  BRANDS: "/brands",
};

export const Equipments = {
  LIST: "/equipments",
  GETEQUIPMENTDBA: () => `/equipments/merchant-equipments`,
  BY_ID: (id) => `/equipments/${id}`,
  STATUS: (id) => `/equipments/${id}/status`,
  EQUIPMENT_LOGS: (id) => `/equipments/${id}/equipment-logs`,
};

// E-Sign Templates (for Create Contract form)
export const E_SIGN_TEMPLATES = {
  LIST: "/e-sign-templates?relations[0]=status&relations[1]=author",
};

// Daily Summary (agent call reports) – GET list, POST create, GET/PUT/DELETE by id, POST import
export const DAILY_SUMMARY = {
  LIST: "/agent-call-reports",
  CREATE: "/agent-call-reports",
  BY_ID: (id) => `/agent-call-reports/${id}`,
  IMPORT: "/agent-call-reports/import",
  /** Assign numbers / dial-from numbers for dropdown */
  // ASSIGNED_NUMBERS: '/daily-summaries/assigned-numbers',
};

// E-Sign Contracts (listing, create, actions)
export const E_SIGN_CONTRACTS = {
  LIST: "/e-sign-contracts",
  CREATE: "/e-sign-contracts",
  BY_ID: (id) => `/e-sign-contracts/${id}`,
  /** POST /e-sign-contracts/:id/resend_sign_request?signer_api_id= */
  RESEND: (contractId, signerApiId) =>
    `/e-sign-contracts/${contractId}/resend_sign_request${signerApiId ? `?signer_api_id=${encodeURIComponent(signerApiId)}` : ""}`,
};

// Invoices — GET/POST multipart on /invoices; relations via query (see invoiceApiHelpers.js)
export const INVOICES = {
  LIST: "/invoices",
  BY_ID: (id) => `/invoices/${id}`,
  /** POST form-data: _method=PUT, amount */
  RECREATE_INSTALLMENT_TOKEN: (id) =>
    `/invoices/${id}/recreate-installment-token`,
};

/** Reference data for invoice forms (adjust paths if your API differs). */
export const INVOICE_REFERENCE = {
  CURRENCIES: "/currencies",
  PAYMENT_TYPES: "/payment-types",
  ACCOUNTS: "/payment-accounts",
  PAYMENT_GATEWAYS: "/payment-gateways",
  BY_ID: (id) => `/payment-accounts/${id}`,
};

// Payments — GET list / single (relations optional; see paymentApiHelpers.js)
export const PAYMENTS = {
  LIST: "/payments",
  BY_ID: (id) => `/payments/${id}`,
  STATUS: (id) => `/payments/${id}/status`,
};

// Payment Accounts — GET list / single (relations optional; see paymentApiHelpers.js)
// export const PAYMENT_ACCOUNTS = {
//   LIST: "/payment-accounts",
// BY_ID: (id) => `/payment-accounts/${id}`,
// STATUS: (id) => `/payment-accounts/${id}/status`,
// };

// Payment errors — GET list/detail (relations: see paymentErrors/paymentErrorApiHelpers.js)
export const PAYMENT_ERRORS = {
  LIST: "/payment-errors",
  BY_ID: (id) => `/payment-errors/${id}`,
};

// Brands — CRUD on /brands; form-data on POST/PUT (see brands/CreateBrand.jsx)
export const BRANDS = {
  LIST: "/brands",
  BY_ID: (id) => `/brands/${id}`,
};

// Services — CRUD on /services
export const SERVICES = {
  LIST: "/services",
  BY_ID: (id) => `/services/${id}`,
  /** POST multipart with _method=PUT */
  APPROVE: (id) => `/services/${id}/is-approve`,
};

// Service Plans — CRUD on /service-plans; form-data on POST/PUT (see servicePlans/CreateServicePlan.jsx)
export const SERVICE_PLANS = {
  LIST: "/service-plans",
  CREATE: "/service-plans",
  BY_ID: (id) => `/service-plans/${id}`,
  /** POST multipart with _method=PUT */
  // APPROVE: (id) => `/service-plans/${id}/is-approve`,
};

// Companies — CRUD on /companies (multipart for logo where applicable)
export const COMPANIES = {
  LIST: "/companies",
  BY_ID: (id) => `/companies/${id}`,
};

// Task types — CRUD on /task-types (form-data on POST/PUT per backend)
export const TASK_TYPES = {
  LIST: "/task-types",
  BY_ID: (id) => `/task-types/${id}`,
};

// Task categories — CRUD on /task-categories (form-data on POST/PUT per backend)
export const TASK_CATEGORIES = {
  LIST: "/task-categories",
  BY_ID: (id) => `/task-categories/${id}`,
};

// Task templates — CRUD on /task-templates (form-data on POST/PUT per backend)
export const TASK_TEMPLATES = {
  LIST: "/task-templates",
  BY_ID: (id) => `/task-templates/${id}`,
};

// Tasks — CRUD on /tasks (form-data on POST/PUT per backend)
export const TASKS = {
  LIST: "/tasks",
  BY_ID: (id) => `/tasks/${id}`,
};

// Task comments — GET/POST on /task-comments
export const TASK_COMMENTS = {
  LIST: "/task-comments",
  BY_ID: (id) => `/task-comments/${id}`,
};

// Quick notes — POST create on LIST; POST update on BY_ID with multipart + _method=PUT; pin / un-pin actions
export const QUICK_NOTES = {
  LIST: "/quick-notes",
  BY_ID: (id) => `/quick-notes/${id}`,
  MARK_AS_PIN: (id) => `/quick-notes/${id}/mark-as-pin`,
  UNMARK_AS_PIN: (id) => `/quick-notes/${id}/un-mark-as-pin`,
  MARK_AS_COMPLETE: (id) => `/quick-notes/${id}/mark-as-complete`,
  UNMARK_AS_COMPLETE: (id) => `/quick-notes/${id}/unmark-as-complete`,
};

// Lead quizzes — CRUD on /lead-quizzes
export const LEAD_QUIZZES = {
  LIST: "/lead-quizzes",
  BY_ID: (id) => `/lead-quizzes/${id}`,
};

// Lead reports — GET (query params where noted)
export const LEAD_REPORTS = {
  EXPORT_SALE_INFORMATION: "/lead-reports/export-report",
  PAYMENT_SUMMARY: "/lead-reports/payment-summary",
  /** Query: from_date, to_date (YYYY-MM-DD) */
  CLIENTS_AS_PER_STATUS: "/lead-reports/clients_as_per_status",
};

/** Reference data for brand forms */
export const BRAND_REFERENCE = {
  ACCOUNTS: "/payment-accounts",
  CATEGORIES: "/brand-categories",
};


export const ORDERS = {
  LIST: "/orders",
  CREATE: "/orders",
  BY_ID: (id) => `/orders/${id}`,
  // UPDATE: (id) => `/orders/${id}`,
  DELETE: (id) => `/orders/${id}`
}
