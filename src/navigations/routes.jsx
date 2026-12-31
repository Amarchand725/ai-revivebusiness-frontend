/**
 * Centralized route configuration for the CRM application.
 * Single source of truth for paths, permissions, and route definitions.
 */
import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import ProtectedRoute from "../components/ProtectedRoute";
import Login from "../components/Login/Login";
import Register from "../components/Register";
import { LIST_ROUTE_ANY_PERMISSIONS } from "./resourceListPermissions";
import {
  ORDER_CREATE_PATH,
  ORDER_LIST_PATH,
  ORDER_VIEW_PATH,
  PAYMENT_ACCOUNTS_CREATE_PATH,
  PAYMENT_ACCOUNTS_EDIT_PATH,
  PAYMENT_ACCOUNTS_LIST_PATH,
  PAYMENT_ACCOUNTS_VIEW_PATH,
  SERVICE_PLANS_CREATE_PATH,
  SERVICE_PLANS_EDIT_PATH,
  SERVICE_PLANS_LIST_PATH,
  SERVICE_PLANS_VIEW_PATH,
} from "./path.jsx";

const Dashboard = lazy(() => import("../pages/Dashboard.jsx"));
const CreateMerchant = lazy(() => import("../pages/CreateMerchant"));
const InUnderwriting = lazy(() => import("../pages/InUnderwriting"));
const Pending = lazy(() => import("../pages/Pending"));
const Complete = lazy(() => import("../pages/Complete"));
const ViewMerchant = lazy(() => import("../pages/ViewMerchant"));
const ProfilePage = lazy(() => import("../pages/ProfilePage.jsx"));
const UserCreatePage = lazy(() => import("../pages/UserCreatePage.jsx"));
const UserListPage = lazy(() => import("../pages/UserListPage.jsx"));
const CustomerCreatePage = lazy(() => import("../pages/CustomerCreatePage.jsx"));
const CustomerListPage = lazy(() => import("../pages/CustomerListPage.jsx"));
const TeamsListPage = lazy(() => import("../pages/TeamsListPage.jsx"));
const CreateTeamPage = lazy(() => import("../pages/CreateTeamPage.jsx"));
const ViewLogsPage = lazy(() => import("../pages/ViewLogsPage.jsx"));
const LeadList = lazy(() => import("../pages/Leads/LeadList.jsx"));
const CreateLead = lazy(() => import("../pages/Leads/CreateLead.jsx"));
const MeetingCalendar = lazy(() => import("../pages/meetings/MeetingCalendar.jsx"));
const MeetingView = lazy(() => import("../pages/meetings/MeetingView.jsx"));
const CreateMeeting = lazy(() => import("../pages/meetings/CreateMeeting.jsx"));
const EditMeeting = lazy(() => import("../pages/meetings/EditMeeting.jsx"));
const SalesDbaListing = lazy(() => import("../pages/SalesDbaListing.jsx"));
const LeadDetail = lazy(() => import("../pages/Leads/LeadDetail.jsx"));
const PermissionAssignment = lazy(() => import("../pages/permission/PermissionAssignment.jsx"));
const RoleList = lazy(() => import("../pages/roles/RoleList.jsx"));
const CreateRole = lazy(() => import("../pages/roles/CreateRole.jsx"));
const IssueList = lazy(() => import("../pages/Issues/IssueList.jsx"));
const IssueDetail = lazy(() => import("../pages/Issues/IssueDetail.jsx"));
const MerchantList = lazy(() => import("../pages/Merchants/MerchantsList.jsx"));
const Equipemnts = lazy(() => import("../pages/Merchants/Equipemnts.jsx"));
const ContractList = lazy(() => import("../pages/contracts/ContractList.jsx"));
const DailySummaryList = lazy(() => import("../pages/dailySummary/DailySummaryList.jsx"));
const CreateDailySummary = lazy(() => import("../pages/dailySummary/CreateDailySummary.jsx"));
const EditDailySummary = lazy(() => import("../pages/dailySummary/EditDailySummary.jsx"));
const ViewDailySummary = lazy(() => import("../pages/dailySummary/ViewDailySummary.jsx"));
const CallsCounterSummary = lazy(() => import("../pages/CallsCounterSummary.jsx"));
const LeadsReport = lazy(() => import("../pages/LeadsReport.jsx"));
const RecentActivitiesReport = lazy(() => import("../pages/reports/RecentActivitiesReport.jsx"));
const GenerateSalesInformation = lazy(() => import("../pages/reports/GenerateSalesInformation.jsx"));
const GeneratePaymentSummary = lazy(() => import("../pages/reports/GeneratePaymentSummary.jsx"));
const ClientsAsPerStatus = lazy(() => import("../pages/reports/ClientsAsPerStatus.jsx"));
const NotificationsPage = lazy(() => import("../pages/NotificationsPage.jsx"));
const NotificationDesignPreview = lazy(() => import("../pages/NotificationDesignPreview.jsx"));
const CallRecordList = lazy(() => import("../pages/callRecords/CallRecordList.jsx"));
const CreateCallRecord = lazy(() => import("../pages/callRecords/CreateCallRecord.jsx"));
const ViewCallRecord = lazy(() => import("../pages/callRecords/ViewCallRecord.jsx"));
const EditCallRecord = lazy(() => import("../pages/callRecords/EditCallRecord.jsx"));
const InvoiceList = lazy(() => import("../pages/invoices/InvoiceList.jsx"));
const CreateInvoice = lazy(() => import("../pages/invoices/CreateInvoice.jsx"));
const ViewInvoice = lazy(() => import("../pages/invoices/ViewInvoice.jsx"));
const PaymentsList = lazy(() => import("../pages/payments/PaymentsList.jsx"));
const ViewPayment = lazy(() => import("../pages/payments/ViewPayment.jsx"));
const BrandList = lazy(() => import("../pages/brands/BrandList.jsx"));
const CreateBrand = lazy(() => import("../pages/brands/CreateBrand.jsx"));
const ViewBrand = lazy(() => import("../pages/brands/ViewBrand.jsx"));
const ServicesList = lazy(() => import("../pages/services/ServicesList.jsx"));
const CreateService = lazy(() => import("../pages/services/CreateService.jsx"));
const ViewService = lazy(() => import("../pages/services/ViewService.jsx"));
const LeadQuizList = lazy(() => import("../pages/leadQuizzes/LeadQuizList.jsx"));
const CreateLeadQuiz = lazy(() => import("../pages/leadQuizzes/CreateLeadQuiz.jsx"));
const ViewLeadQuiz = lazy(() => import("../pages/leadQuizzes/ViewLeadQuiz.jsx"));
const CompanyList = lazy(() => import("../pages/companies/CompanyList.jsx"));
const CreateCompany = lazy(() => import("../pages/companies/CreateCompany.jsx"));
const ViewCompany = lazy(() => import("../pages/companies/ViewCompany.jsx"));
const TaskTypeList = lazy(() => import("../pages/taskTypes/TaskTypeList.jsx"));
const CreateTaskType = lazy(() => import("../pages/taskTypes/CreateTaskType.jsx"));
const ViewTaskType = lazy(() => import("../pages/taskTypes/ViewTaskType.jsx"));
const TaskCategoryList = lazy(() => import("../pages/taskCategories/TaskCategoryList.jsx"));
const CreateTaskCategory = lazy(() => import("../pages/taskCategories/CreateTaskCategory.jsx"));
const ViewTaskCategory = lazy(() => import("../pages/taskCategories/ViewTaskCategory.jsx"));
const TaskTemplateList = lazy(() => import("../pages/taskTemplates/TaskTemplateList.jsx"));
const CreateTaskTemplate = lazy(() => import("../pages/taskTemplates/CreateTaskTemplate.jsx"));
const ViewTaskTemplate = lazy(() => import("../pages/taskTemplates/ViewTaskTemplate.jsx"));
const TaskList = lazy(() => import("../pages/tasks/TaskList.jsx"));
const CreateTask = lazy(() => import("../pages/tasks/CreateTask.jsx"));
const ViewTask = lazy(() => import("../pages/tasks/ViewTask.jsx"));
const PaymentErrorList = lazy(() => import("../pages/paymentErrors/PaymentErrorList.jsx"));
const ViewPaymentError = lazy(() => import("../pages/paymentErrors/ViewPaymentError.jsx"));
const PaymentAccounts = lazy(() => import("../pages/paymentAccounts/index.jsx"));
const AddPaymentAccounts = lazy(() => import("../pages/paymentAccounts/AddPaymentAccounts.jsx"));
const PaymentAccountDetails = lazy(() => import("../pages/paymentAccounts/PaymentAccountDetails.jsx"));
const CreateOrder = lazy(() => import("../pages/orders/CreateOrder.jsx"));
const OrderList = lazy(() => import("../pages/orders/index.jsx"));
const OrderDetails = lazy(() => import("../pages/orders/OrderDetails.jsx"));
const ServicePlans = lazy(() => import("../pages/servicePlans/index.jsx"));
const CreateServicePlan = lazy(() => import("../pages/servicePlans/CreateServicePlan.jsx"));
const ViewServicePlan = lazy(() => import("../pages/servicePlans/ViewServicePlan.jsx"));

const RouteFallback = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
    <CircularProgress aria-label="Loading page" />
  </Box>
);

/** Wraps a component with ProtectedRoute */
const Protected = ({ children, permission, permissions = [] }) => (
  <ProtectedRoute
    requiredPermission={permissions.length > 0 ? undefined : permission}
    requiredPermissions={permissions.length > 0 ? permissions : []}
  >
    {children}
  </ProtectedRoute>
);

/**
 * All application routes. Add new routes here to keep App.js lean.
 */
export const AppRoutes = () => (
  <Suspense fallback={<RouteFallback />}>
    <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    {process.env.NODE_ENV === 'development' && (
      <Route path="/notification-design-preview" element={<NotificationDesignPreview />} />
    )}
    <Route
      path="/"
      element={
        <Protected>
          <Navigate to="/dashboard" replace />
        </Protected>
      }
    />

    <Route
      path="/dashboard"
      element={
        <Protected>
          <Dashboard />
        </Protected>
      }
    />
    <Route
      path="/profile"
      element={
        <Protected>
          <ProfilePage />
        </Protected>
      }
    />
    <Route
      path="/notifications"
      element={
        <Protected>
          <NotificationsPage />
        </Protected>
      }
    />

    {/* Merchant / DBA routes */}
    <Route
      path="/create-merchant"
      element={
        <Protected permission="dba-create">
          <CreateMerchant />
        </Protected>
      }
    />
    <Route
      path="/in-underwriting"
      element={
        <Protected permission="dba-list">
          <InUnderwriting />
        </Protected>
      }
    />

    <Route
      path="/merchants/accounts"
      element={
        <Protected permission="dba-list">
          <MerchantList />
        </Protected>
      }
    />
    <Route
      path="/merchants/equipments"
      element={
        <Protected permission="dba-list">
          <Equipemnts />
        </Protected>
      }
    />

    <Route
      path="/pending"
      element={
        <Protected permission="dba-pending-list">
          <Pending />
        </Protected>
      }
    />
    <Route
      path="/complete"
      element={
        <Protected permission="dba-completed-list">
          <Complete />
        </Protected>
      }
    />
    <Route
      path="/view-merchant"
      element={
        <Protected permission="dba-view">
          <ViewMerchant />
        </Protected>
      }
    />
    <Route
      path="/sales-dba"
      element={
        <Protected permission="dba-sales-list">
          <SalesDbaListing />
        </Protected>
      }
    />

    {/* User management */}
    <Route
      path="/create-user"
      element={
        <Protected permissions={["user-create", "user-edit", "user-view"]}>
          <UserCreatePage />
        </Protected>
      }
    />
    <Route
      path="/users-list"
      element={
        <Protected permissions={["user-list", "user-direct-permission"]}>
          <UserListPage />
        </Protected>
      }
    />

    {/* Customer management */}
    <Route
      path="/create-customer"
      element={
        <Protected permissions={["customer-create", "customer-edit", "customer-view"]}>
          <CustomerCreatePage />
        </Protected>
      }
    />
    <Route
      path="/customers-list"
      element={
        <Protected permissions={["customer-list", "customer-list-front"]}>
          <CustomerListPage />
        </Protected>
      }
    />

    {/* Team management */}
    <Route
      path="/teams-lists"
      element={
        <Protected permission="team-list">
          <TeamsListPage />
        </Protected>
      }
    />
    <Route
      path="/create-team"
      element={
        <Protected permission="team-create">
          <CreateTeamPage />
        </Protected>
      }
    />

    {/* Leads */}
    <Route
      path="/leads"
      element={
        <Protected permission="lead-list">
          <LeadList />
        </Protected>
      }
    />
    <Route
      path="/leads/create"
      element={
        <Protected permission="lead-create">
          <CreateLead />
        </Protected>
      }
    />
    <Route
      path="/leads/edit/:id"
      element={
        <Protected permission="lead-edit">
          <CreateLead />
        </Protected>
      }
    />
    <Route
      path="/leads/view/:id"
      element={
        <Protected permission="lead-view">
          <LeadDetail />
        </Protected>
      }
    />

    {/* Call recordings */}
    <Route
      path="/call-records"
      element={
        <Protected permission="call-record-list">
          <CallRecordList />
        </Protected>
      }
    />
    <Route
      path="/call-records/create"
      element={
        <Protected permission="call-record-create">
          <CreateCallRecord />
        </Protected>
      }
    />
    <Route
      path="/call-records/view/:id"
      element={
        <Protected permission="call-record-view">
          <ViewCallRecord />
        </Protected>
      }
    />
    <Route
      path="/call-records/edit/:id"
      element={
        <Protected permission="call-record-edit">
          <EditCallRecord />
        </Protected>
      }
    />

    {/* Issues */}
    <Route
      path="/issues"
      element={
        <Protected permission="issue-list">
          <IssueList />
        </Protected>
      }
    />
    <Route
      path="/issues/view/:id"
      element={
        <Protected permission="issue-view">
          <IssueDetail />
        </Protected>
      }
    />

    {/* Roles */}
    <Route
      path="/roles"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/roles"]}>
          <RoleList />
        </Protected>
      }
    />
    <Route
      path="/roles/create"
      element={
        <Protected permission="role-create">
          <CreateRole />
        </Protected>
      }
    />
    <Route
      path="/roles/edit/:id"
      element={
        <Protected permission="role-edit">
          <CreateRole />
        </Protected>
      }
    />
    <Route path="/permission/role" element={<Navigate to="/roles" replace />} />
    <Route
      path="/permissions/assign"
      element={
        <Protected permissions={["role-view", "user-direct-permission"]}>
          <PermissionAssignment />
        </Protected>
      }
    />

    {/*  */}
    {/* Contracts */}
    <Route
      path="/contracts"
      element={
        <Protected permission="eSignContract-list">
          <ContractList />
        </Protected>
      }
    />

    {/* Invoices (static paths before /invoices) */}
    <Route
      path="/invoices/create"
      element={
        <Protected permission="invoice-create">
          <CreateInvoice />
        </Protected>
      }
    />
    <Route
      path="/invoices/edit/:id"
      element={
        <Protected permission="invoice-edit">
          <CreateInvoice />
        </Protected>
      }
    />
    <Route
      path="/invoices/view/:id"
      element={
        <Protected permission="invoice-view">
          <ViewInvoice />
        </Protected>
      }
    />
    <Route
      path="/invoices"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/invoices"]}>
          <InvoiceList />
        </Protected>
      }
    />

    {/* Payments */}
    <Route
      path="/payments/view/:id"
      element={
        <Protected permission="payment-view">
          <ViewPayment />
        </Protected>
      }
    />
    <Route
      path="/payments"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/payments"]}>
          <PaymentsList />
        </Protected>
      }
    />

    {/* Payment errors */}
    <Route
      path="/payment-errors/view/:id"
      element={
        <Protected permission="payment-error-view">
          <ViewPaymentError />
        </Protected>
      }
    />
    <Route
      path="/payment-errors"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/payment-errors"]}>
          <PaymentErrorList />
        </Protected>
      }
    />
    {/* Payments Account */}
    <Route
      path={PAYMENT_ACCOUNTS_LIST_PATH}
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/payment-accounts"]}>
          <PaymentAccounts />
        </Protected>
      }
    />
    <Route
      path={PAYMENT_ACCOUNTS_CREATE_PATH}
      element={
        <Protected permission="payment-account-create">
          <AddPaymentAccounts />
        </Protected>
      }
    />
    <Route
      path={PAYMENT_ACCOUNTS_EDIT_PATH}
      element={
        <Protected permission="payment-account-edit">
          <AddPaymentAccounts />
        </Protected>
      }
    />
    <Route
      path={PAYMENT_ACCOUNTS_VIEW_PATH}
      element={
        <Protected permission="payment-account-view">
          <PaymentAccountDetails />
        </Protected>
      }
    />

    {/* Order */}

    <Route
      path={ORDER_LIST_PATH}
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/orders"]}>
          <OrderList />
        </Protected>
      }
    />
    <Route
      path={ORDER_CREATE_PATH}
      element={
        <Protected permission="order-create">
          <CreateOrder />
        </Protected>
      }
    />
    <Route
      path={ORDER_VIEW_PATH}
      element={
        <Protected permission="order-view">
          <OrderDetails />
        </Protected>
      }
    />

    {/* Brands */}
    <Route
      path="/brands/create"
      element={
        <Protected permission="brand-create">
          <CreateBrand />
        </Protected>
      }
    />
    <Route
      path="/brands/edit/:id"
      element={
        <Protected permission="brand-edit">
          <CreateBrand />
        </Protected>
      }
    />
    <Route
      path="/brands/view/:id"
      element={
        <Protected permission="brand-view">
          <ViewBrand />
        </Protected>
      }
    />
    <Route
      path="/brands"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/brands"]}>
          <BrandList />
        </Protected>
      }
    />

    {/* Services */}
    <Route
      path="/services/create"
      element={
        <Protected permission="service-create">
          <CreateService />
        </Protected>
      }
    />
    <Route
      path="/services/edit/:id"
      element={
        <Protected permission="service-edit">
          <CreateService />
        </Protected>
      }
    />
    <Route
      path="/services/view/:id"
      element={
        <Protected permission="service-view">
          <ViewService />
        </Protected>
      }
    />
    <Route
      path="/services"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/services"]}>
          <ServicesList />
        </Protected>
      }
    />

    {/* Service Plans */}
    <Route
      path={SERVICE_PLANS_LIST_PATH}
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/service-plans"]}>
          <ServicePlans />
        </Protected>
      }
    />
    <Route
      path={SERVICE_PLANS_CREATE_PATH}
      element={
        <Protected permission="service-plan-create">
          <CreateServicePlan />
        </Protected>
      }
    />
    <Route
      path={SERVICE_PLANS_EDIT_PATH}
      element={
        <Protected permission="service-plan-edit">
          <CreateServicePlan />
        </Protected>
      }
    />
    <Route
      path={SERVICE_PLANS_VIEW_PATH}
      element={
        <Protected permission="service-plan-view">
          <ViewServicePlan />
        </Protected>
      }
    />

    {/* Companies */}
    <Route
      path="/companies/create"
      element={
        <Protected permission="company-create">
          <CreateCompany />
        </Protected>
      }
    />
    <Route
      path="/companies/edit/:id"
      element={
        <Protected permission="company-edit">
          <CreateCompany />
        </Protected>
      }
    />
    <Route
      path="/companies/view/:id"
      element={
        <Protected permission="company-view">
          <ViewCompany />
        </Protected>
      }
    />
    <Route
      path="/companies"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/companies"]}>
          <CompanyList />
        </Protected>
      }
    />

    {/* Task types */}
    <Route
      path="/task-types/create"
      element={
        <Protected permission="task-type-create">
          <CreateTaskType />
        </Protected>
      }
    />
    <Route
      path="/task-types/edit/:id"
      element={
        <Protected permission="task-type-edit">
          <CreateTaskType />
        </Protected>
      }
    />
    <Route
      path="/task-types/view/:id"
      element={
        <Protected permission="task-type-view">
          <ViewTaskType />
        </Protected>
      }
    />
    <Route
      path="/task-types"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/task-types"]}>
          <TaskTypeList />
        </Protected>
      }
    />

    {/* Task categories */}
    <Route
      path="/task-categories/create"
      element={
        <Protected permission="task-category-create">
          <CreateTaskCategory />
        </Protected>
      }
    />
    <Route
      path="/task-categories/edit/:id"
      element={
        <Protected permission="task-category-edit">
          <CreateTaskCategory />
        </Protected>
      }
    />
    <Route
      path="/task-categories/view/:id"
      element={
        <Protected permission="task-category-view">
          <ViewTaskCategory />
        </Protected>
      }
    />
    <Route
      path="/task-categories"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/task-categories"]}>
          <TaskCategoryList />
        </Protected>
      }
    />

    {/* Task templates */}
    <Route
      path="/task-templates/create"
      element={
        <Protected permission="task-template-create">
          <CreateTaskTemplate />
        </Protected>
      }
    />
    <Route
      path="/task-templates/edit/:id"
      element={
        <Protected permission="task-template-edit">
          <CreateTaskTemplate />
        </Protected>
      }
    />
    <Route
      path="/task-templates/view/:id"
      element={
        <Protected permission="task-template-view">
          <ViewTaskTemplate />
        </Protected>
      }
    />
    <Route
      path="/task-templates"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/task-templates"]}>
          <TaskTemplateList />
        </Protected>
      }
    />

    {/* Tasks */}
    <Route
      path="/tasks/create"
      element={
        <Protected permission="task-create">
          <CreateTask />
        </Protected>
      }
    />
    <Route
      path="/tasks/edit/:id"
      element={
        <Protected permission="task-edit">
          <CreateTask />
        </Protected>
      }
    />
    <Route
      path="/tasks/view/:id"
      element={
        <Protected permission="task-view">
          <ViewTask />
        </Protected>
      }
    />
    <Route
      path="/tasks"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/tasks"]}>
          <TaskList />
        </Protected>
      }
    />

    {/* Lead quizzes */}
    <Route
      path="/lead-quizzes/create"
      element={
        <Protected permission="lead-quiz-create">
          <CreateLeadQuiz />
        </Protected>
      }
    />
    <Route
      path="/lead-quizzes/edit/:id"
      element={
        <Protected permission="lead-quiz-edit">
          <CreateLeadQuiz />
        </Protected>
      }
    />
    <Route
      path="/lead-quizzes/view/:id"
      element={
        <Protected permission="lead-quiz-view">
          <ViewLeadQuiz />
        </Protected>
      }
    />
    <Route
      path="/lead-quizzes"
      element={
        <Protected permissions={LIST_ROUTE_ANY_PERMISSIONS["/lead-quizzes"]}>
          <LeadQuizList />
        </Protected>
      }
    />

    {/* Daily Summary / Agent Call Reports */}
    <Route
      path="/daily-summary"
      element={
        <Protected permission="agentCallReport-list">
          <DailySummaryList />
        </Protected>
      }
    />
    <Route
      path="/daily-summary/create"
      element={
        <Protected permission="agentCallReport-create">
          <CreateDailySummary />
        </Protected>
      }
    />
    <Route
      path="/daily-summary/edit/:id"
      element={
        <Protected permission="agentCallReport-edit">
          <EditDailySummary />
        </Protected>
      }
    />
    <Route
      path="/daily-summary/view/:id"
      element={
        <Protected permission="agentCallReport-view">
          <ViewDailySummary />
        </Protected>
      }
    />

    {/* Calls Counter Summary */}
    <Route
      path="/calls-counter-summary"
      element={
        <Protected>
          <CallsCounterSummary />
        </Protected>
      }
    />
    {/* Leads Report */}
    <Route
      path="/leads-report"
      element={
        <Protected>
          <LeadsReport />
        </Protected>
      }
    />
    <Route
      path="/reports/generate-sales-information"
      element={
        <Protected>
          <GenerateSalesInformation />
        </Protected>
      }
    />
    <Route
      path="/reports/generate-payment-summary"
      element={
        <Protected>
          <GeneratePaymentSummary />
        </Protected>
      }
    />
    <Route
      path="/reports/clients-as-per-status"
      element={
        <Protected>
          <ClientsAsPerStatus />
        </Protected>
      }
    />
    <Route
      path="/reports/recent-activities"
      element={
        <Protected permission="log-activity-view">
          <RecentActivitiesReport />
        </Protected>
      }
    />

    {/* Other */}
    <Route
      path="/view-log/:id"
      element={
        <Protected permission="log-activity-view">
          <ViewLogsPage />
        </Protected>
      }
    />
    {/* Meetings */}
    <Route
      path="/meetings/calendar"
      element={
        <Protected permission="meeting-list">
          <MeetingCalendar />
        </Protected>
      }
    />
    <Route
      path="/meetings/create"
      element={
        <Protected permission="meeting-create">
          <CreateMeeting />
        </Protected>
      }
    />
    <Route
      path="/meetings/edit/:id"
      element={
        <Protected permission="meeting-edit">
          <EditMeeting />
        </Protected>
      }
    />
    <Route
      path="/meetings/view/:id"
      element={
        <Protected permission="meeting-view">
          <MeetingView />
        </Protected>
      }
    />

    <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  </Suspense>
);
