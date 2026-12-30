import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Box, Container, Typography, Skeleton, Button, Alert } from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  useLazyGetOverviewDataQuery,
  useLazyGetTeamsQuery,
} from "../store/api";
import { extractList } from "../utils/response";
import { useLazySelectOptions } from "../hooks/useLazySelectOptions";
import PageLayout from "../components/layout/PageLayout";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import {
  AdminDashboard,
  CloserDashboard,
  DefaultDashboard,
  LeadGenDashboard,
} from "../components/dashboard";
import { DashboardDrilldownContext } from "../components/dashboard/dashboardDrilldown";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [fetchOverviewData] = useLazyGetOverviewDataQuery();
  const [fetchTeams] = useLazyGetTeamsQuery();
  const teamsSelect = useLazySelectOptions(fetchTeams, {
    mapResult: (res) => extractList(res),
  });
  const { user, hasPermission } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [overviewError, setOverviewError] = useState(null);
  const overviewRequestRef = useRef(0);
  const lastOverviewParamsRef = useRef({});
  // Filters the dashboard was last loaded with — dashboard cards link to lists using these.
  const [appliedFilters, setAppliedFilters] = useState({});

  // Admin filters
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [teamFilterId, setTeamFilterId] = useState("");

  // Per Team table: search & pagination
  const [teamSearch, setTeamSearch] = useState("");
  const [teamTablePage, setTeamTablePage] = useState(0);
  const [teamTableRowsPerPage, setTeamTableRowsPerPage] = useState(10);

  const [filtersOpen, setFiltersOpen] = useState(false);

  const userRole = user?.roles?.[0]?.name;
  const userName = user?.name;
  const dashboardType = overview?.data?.dashboard?.type;
  // Prefer the backend-authorized dashboard type. Role checks remain only as a
  // compatibility fallback while an older API response is being served.
  const isAdmin = dashboardType
    ? dashboardType === "company"
    : userRole === "Admin" || hasPermission("full-access");
  const isCloser = dashboardType
    ? dashboardType === "personal-closer"
    : !isAdmin && userRole === "Closer";
  const isLeadGen = dashboardType
    ? dashboardType === "personal-sales"
    : !isAdmin && (userRole || "").toLowerCase() === "lead gen";
  const isSalesLead = dashboardType
    ? dashboardType === "team-sales"
    : !isAdmin && (userRole || "").toLowerCase() === "sales lead";

  const dashboardData = {
    overview: overview?.data ?? overview,
  };

  const drilldownContext = useMemo(
    () => ({ filters: appliedFilters, scopeToUser: isCloser }),
    [appliedFilters, isCloser],
  );

  const fetchOverview = useCallback(
    async (params) => {
      const requestParams = params ?? {};
      const requestId = ++overviewRequestRef.current;
      lastOverviewParamsRef.current = requestParams;
      setLoading(true);
      setOverviewError(null);
      try {
        const res = await fetchOverviewData(requestParams).unwrap();
        if (requestId !== overviewRequestRef.current) return;
        setOverview(res);
        setAppliedFilters({
          date_from: requestParams?.date_from || "",
          date_to: requestParams?.date_to || "",
          team_id: requestParams?.team_id || "",
        });
      } catch (requestError) {
        if (requestId === overviewRequestRef.current) {
          setOverviewError(
            requestError?.data?.message || "Failed to refresh dashboard data.",
          );
        }
      } finally {
        if (requestId === overviewRequestRef.current) setLoading(false);
      }
    },
    [fetchOverviewData],
  );

  const loadDashboardData = useCallback(() => {
    fetchOverview({});
  }, [fetchOverview]);

  /** Map /dashboards/total API response to admin/closer shape. Supports both flat data and legacy reports payloads. */
  const parseOverviewForRole = useCallback(() => {
    const raw = overview?.data ?? overview;
    const reports = raw?.reports || raw || {};
    // const dbaCounts = reports?.dba_counts || raw?.dba_counts || {};
    const statusList = Array.isArray(raw?.status)
      ? raw.status
      : [
          // { name: 'total dbas', dbas_count: dbaCounts.total_dbas ?? 0 },
          // { name: 'in process', dbas_count: dbaCounts.in_process ?? 0 },
          // { name: 'under-writing', dbas_count: dbaCounts.under_writing ?? 0 },
          // { name: 'declined', dbas_count: dbaCounts.declined ?? 0 },
          // { name: 'approved', dbas_count: dbaCounts.approved ?? 0 },
          // { name: 'pending', dbas_count: dbaCounts.pending ?? 0 },
          // { name: 'sales-pending', dbas_count: dbaCounts.sales_pending ?? 0 },
          // { name: 'complete', dbas_count: dbaCounts.complete ?? 0 },
        ];
    const meetingsData = reports.meeting_summary || reports.meetings || {};
    const taskSummary = raw?.taskSummary ?? reports?.taskSummary ?? {};
    const agentCallReport = reports.agentCallReport || {
      lead_gen_reports: [],
      closer_reports: [],
    };
    const isAdminData =
      reports.teams?.length > 0 ||
      Object.keys(reports.summary || {}).length > 0;

    if (isAdmin && (isAdminData || statusList.length > 0)) {
      const teams = (reports.teams || []).map((t) => ({
        id: t.team_id ?? t.id,
        name: t.team_name ?? t.name,
        total_leads: t.total_leads,
        sales_generated: t.sales_generated,
        declined: t.declined,
        in_process: t.in_process,
        not_interested: t.not_interested,
        follow_up: t.follow_up,
        pending: t.pending,
        orders_total: t.orders_total,
        revenue: t.revenue,
        conversion_rate:
          t.conversion_rate != null ? Number(t.conversion_rate) : null,
      }));
      const sum = reports.summary || {};
      const teamLeadsSum = (reports.teams || []).reduce(
        (acc, t) => acc + Number(t.total_leads || 0),
        0,
      );
      const bucketSum = [
        sum.approved,
        sum.on_hold,
        sum.declined,
        sum.not_interested,
        sum.follow_up,
        sum.in_process,
        sum.pending,
        sum.new_lead,
      ].reduce((a, b) => a + Number(b || 0), 0);
      const hasApiTotalLeads =
        sum.total_leads != null && sum.total_leads !== "";
      const apiTotalNum = hasApiTotalLeads ? Number(sum.total_leads) : NaN;
      const totalLeadsDisplay =
        hasApiTotalLeads && !Number.isNaN(apiTotalNum)
          ? apiTotalNum
          : teamLeadsSum || bucketSum;
      const overdueLeads =
        sum.overdue_leads ??
        sum.overdueLeads ??
        reports.overdue_leads ??
        raw?.overdue_leads ??
        raw?.data?.overdue_leads;
      return {
        admin: {
          teams,
          summary: {
            approved: sum.approved,
            on_hold: sum.on_hold,
            sales_generated: sum.sales_generated,
            declined: sum.declined,
            not_interested: sum.not_interested,
            follow_up: sum.follow_up,
            in_process: sum.in_process,
            pending: sum.pending,
            new_lead: sum.new_lead,
            overdue_leads:
              overdueLeads != null && overdueLeads !== ""
                ? Number(overdueLeads)
                : undefined,
            total_leads: totalLeadsDisplay,
          },
          sales: raw?.sales ?? reports.sales ?? {},
          meetings: {
            upcoming_meetings: meetingsData.upcoming_meetings,
            missed_meetings: meetingsData.missed_meetings,
            rescheduled_meetings: meetingsData.rescheduled_meetings,
            completed_meetings: meetingsData.completed_meetings,
          },
          taskSummary,
          status: statusList,
          total_users:
            raw?.total_users ??
            raw?.total_active_users ??
            reports?.total_users ??
            reports?.total_active_users,
          agentCallReport: {
            lead_gen_reports: agentCallReport.lead_gen_reports || [],
            closer_reports: agentCallReport.closer_reports || [],
          },
          monthlySales: Array.isArray(reports.monthlySales)
            ? reports.monthlySales
            : [],
          trend:
            Array.isArray(reports.monthlySales) &&
            reports.monthlySales.length > 0
              ? reports.monthlySales.map((m) =>
                  Number(m?.total_sales ?? m?.sales_generated ?? m?.value ?? 0),
                )
              : (reports.teams || []).map((t) => Number(t.total_leads || 0)),
        },
        closer: null,
      };
    }

    // Closer: flat response at data level (when logged in as closer)
    if (isCloser && raw?.total_leads_assigned != null) {
      const parseConversion = (v) => {
        if (v == null || v === "") return undefined;
        if (typeof v === "number" && !Number.isNaN(v)) return v;
        const s = String(v).replace(/%/g, "").trim();
        const n = parseFloat(s);
        return Number.isNaN(n) ? undefined : n;
      };
      return {
        admin: null,
        closer: {
          total_leads_assigned: raw.total_leads_assigned,
          leads_in_process:
            raw.leads_in_process != null
              ? Number(raw.leads_in_process)
              : undefined,
          leads_declined:
            raw.leads_declined != null ? Number(raw.leads_declined) : undefined,
          sales_generated:
            raw.sales_generated != null
              ? String(raw.sales_generated)
              : undefined,
          conversion_ratio: parseConversion(raw.conversion_ratio),
          pending_follow_ups: raw.pending_followups ?? raw.pending_follow_ups,
          overdue_tickets:
            raw.overdue_tickets != null ? Number(raw.overdue_tickets) : 0,
          sales: raw.sales ?? {},
        },
      };
    }

    // Closer: fallback when API returns reports.closers (e.g. single item)
    if (isCloser && reports?.closers?.length) {
      const currentUserId = user?.id ?? user?.uuid;
      const myRow =
        reports.closers.find(
          (c) => String(c.user_id ?? c.id) === String(currentUserId),
        ) || reports.closers[0];
      if (myRow) {
        return {
          admin: null,
          closer: {
            total_leads_assigned: myRow.total_assigned,
            leads_in_process:
              myRow.in_process != null ? Number(myRow.in_process) : undefined,
            leads_declined:
              myRow.declined_leads != null
                ? Number(myRow.declined_leads)
                : undefined,
            sales_generated:
              myRow.sales_generated != null
                ? String(myRow.sales_generated)
                : undefined,
            conversion_ratio:
              myRow.conversion_rate != null
                ? Number(myRow.conversion_rate)
                : undefined,
            pending_follow_ups:
              myRow.pending_follow_ups ?? myRow.pending_followups,
            overdue_tickets:
              myRow.overdue_tickets != null ? Number(myRow.overdue_tickets) : 0,
            weekly_trend: myRow.weekly_trend,
            lead_breakdown: myRow.lead_breakdown,
          },
        };
      }
    }

    return { admin: null, closer: null };
  }, [overview, isAdmin, isCloser, user?.id, user?.uuid]);

  const loadAdminDashboard = useCallback(() => {
    const params = {
      date_from:
        dateFrom && String(dateFrom).trim() ? String(dateFrom).trim() : "",
      date_to: dateTo && String(dateTo).trim() ? String(dateTo).trim() : "",
      team_id:
        teamFilterId != null && teamFilterId !== "" ? String(teamFilterId) : "",
    };
    fetchOverview(params);
  }, [fetchOverview, dateFrom, dateTo, teamFilterId]);

  const clearAdminFilters = useCallback(() => {
    setDateFrom("");
    setDateTo("");
    setTeamFilterId("");
    fetchOverview({});
  }, [fetchOverview]);

  const loadCloserDashboard = useCallback(() => {
    const params = {
      date_from:
        dateFrom && String(dateFrom).trim() ? String(dateFrom).trim() : "",
      date_to: dateTo && String(dateTo).trim() ? String(dateTo).trim() : "",
    };
    fetchOverview(params);
  }, [fetchOverview, dateFrom, dateTo]);

  const clearCloserFilters = useCallback(() => {
    setDateFrom("");
    setDateTo("");
    fetchOverview({});
  }, [fetchOverview]);

  /** Lead Gen: same /dashboards/total with date_from, date_to only (no team) */
  const loadLeadGenDashboard = useCallback(() => {
    const params = {
      date_from:
        dateFrom && String(dateFrom).trim() ? String(dateFrom).trim() : "",
      date_to: dateTo && String(dateTo).trim() ? String(dateTo).trim() : "",
    };
    fetchOverview(params);
  }, [fetchOverview, dateFrom, dateTo]);

  const clearLeadGenFilters = useCallback(() => {
    setDateFrom("");
    setDateTo("");
    fetchOverview({});
  }, [fetchOverview]);

  const loadDefaultDashboard = useCallback(() => {
    const params = {
      date_from:
        dateFrom && String(dateFrom).trim() ? String(dateFrom).trim() : "",
      date_to: dateTo && String(dateTo).trim() ? String(dateTo).trim() : "",
    };
    fetchOverview(params);
  }, [fetchOverview, dateFrom, dateTo]);

  const clearDefaultFilters = useCallback(() => {
    setDateFrom("");
    setDateTo("");
    fetchOverview({});
  }, [fetchOverview]);

  useEffect(() => {
    loadDashboardData();
    return () => {
      overviewRequestRef.current += 1;
    };
  }, [loadDashboardData]);

  const loadTeamsForFilters = useCallback(() => {
    if (!isAdmin) return Promise.resolve([]);
    return teamsSelect.load().catch(() => []);
  }, [isAdmin, teamsSelect]);

  useEffect(() => {
    if (isAdmin && filtersOpen) {
      void loadTeamsForFilters();
    }
  }, [isAdmin, filtersOpen, loadTeamsForFilters]);

  const teams = teamsSelect.options;
  const parsed = parseOverviewForRole();
  const adminDataFromApi = parsed.admin;
  const closerDataFromApi = parsed.closer;
  const adminData = adminDataFromApi ?? {};
  const teamsMetrics = Array.isArray(adminData.teams) ? adminData.teams : [];

  const summary = adminData.summary ?? {};
  const rawOverview = overview?.data ?? overview;
  const taskSummary =
    adminData.taskSummary ??
    rawOverview?.taskSummary ??
    rawOverview?.reports?.taskSummary ??
    {};
  const meetingsData = adminData.meetings ?? {};
  const statusList = Array.isArray(adminData.status)
    ? adminData.status
    : (dashboardData.overview?.status ?? []);

  const totalUsers =
    adminData.total_users ??
    dashboardData?.overview?.total_users ??
    dashboardData?.overview?.total_active_users;
  const agentCallReport = adminData.agentCallReport ?? {
    lead_gen_reports: [],
    closer_reports: [],
  };
  const closerData = closerDataFromApi ?? {};
  // Lead Gen / Sales Lead: API returns { data: { total_leads, leads_by_status, meetings? } } from same /dashboards/total
  const leadGenTotalLeads = overview?.data?.total_leads ?? 0;
  const leadGenLeadsByStatus = overview?.data?.leads_by_status ?? [];
  const leadGenOverdue = overview?.data?.overdue ?? 0;
  const leadGenConverted = overview?.data?.converted_leads ?? 0;
  const leadGenMeetings = overview?.data?.meetings ?? null;

  // —— Default (non-Admin, non-Closer) stats
  const dbaCounts = dashboardData.overview?.dba_counts ?? {};
  const totalDbaUnderwriting =
    dashboardData.overview?.status?.find((s) => s?.name === "under-writing")
      ?.dbas_count ?? Number(dbaCounts.under_writing ?? 0);
  const totalDbaPending =
    dashboardData.overview?.status?.find((s) => s?.name === "pending")
      ?.dbas_count ?? Number(dbaCounts.pending ?? 0);
  const totalDbaSalesPending =
    dashboardData.overview?.status?.find((s) => s?.name === "sales-pending")
      ?.dbas_count ?? Number(dbaCounts.sales_pending ?? 0);
  const totalDbaComplete =
    dashboardData.overview?.status?.find((s) => s?.name === "complete")
      ?.dbas_count ?? Number(dbaCounts.complete ?? 0);

  return (
    <PageLayout>
      <DashboardDrilldownContext.Provider value={drilldownContext}>
      <Container
        maxWidth="xl"
        sx={{
          p: { xs: 2, sm: 3 },
          width: 1,
          minWidth: 0,
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            mb: 4,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ flex: "1 1 240px", minWidth: 0 }}>
            <Typography
              variant="h4"
              sx={{ fontWeight: 600, color: "grey.800", mb: 1 }}
            >
              {loading ? (
                <Skeleton width={300} />
              ) : (
                `Welcome back, ${userName || "User"}!`
              )}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {loading ? (
                <Skeleton width={400} />
              ) : isAdmin ? (
                "Admin dashboard: teams performance."
              ) : isCloser ? (
                "Your personal performance at a glance."
              ) : isLeadGen ? (
                "Your lead counts and status breakdown."
              ) : isSalesLead ? (
                "Your lead counts, status breakdown and meetings."
              ) : (
                "Here's what's happening with your merchants today."
              )}
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={() => setFiltersOpen((o) => !o)}
            sx={{
              flexShrink: 0,
              borderColor: "#154A8A",
              color: "#154A8A",
              fontWeight: 600,
              textTransform: "none",
              "&:hover": {
                borderColor: "#0d3a6a",
                bgcolor: "rgba(21, 74, 138, 0.06)",
              },
            }}
          >
            {filtersOpen ? "Hide filters" : "Filter"}
          </Button>
        </Box>

        {overviewError && (
          <Alert
            severity="error"
            sx={{ mb: 3 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => fetchOverview(lastOverviewParamsRef.current)}
                disabled={loading}
              >
                Retry
              </Button>
            }
          >
            {overviewError}
            {overview
              ? " Showing the last successfully loaded data; it may be stale."
              : " Dashboard data is currently unavailable."}
          </Alert>
        )}

        {/* —— LEAD GEN / SALES LEAD DASHBOARD (same API: total_leads, leads_by_status, meetings for Sales Lead) —— */}
        {(isLeadGen || isSalesLead) && (
          <LeadGenDashboard
            showFilters={filtersOpen}
            loading={loading}
            totalLeads={leadGenTotalLeads}
            overdue={leadGenOverdue}
            convertedLeads={leadGenConverted}
            leadsByStatus={leadGenLeadsByStatus}
            meetings={leadGenMeetings}
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onApply={loadLeadGenDashboard}
            onClearFilters={clearLeadGenFilters}
          />
        )}

        {isAdmin && (
          <AdminDashboard
            showFilters={filtersOpen}
            loading={loading}
            dateFrom={dateFrom}
            dateTo={dateTo}
            teamFilterId={teamFilterId}
            teams={teams}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onTeamChange={setTeamFilterId}
            onApply={loadAdminDashboard}
            onClearFilters={clearAdminFilters}
            onTeamOpen={loadTeamsForFilters}
            teamsLoading={teamsSelect.loading}
            summary={summary}
            sales={adminData.sales ?? {}}
            taskSummary={taskSummary}
            meetingsData={meetingsData}
            statusList={statusList}
            totalUsers={totalUsers}
            adminData={adminData}
            teamsMetrics={teamsMetrics}
            teamSearch={teamSearch}
            onTeamSearchChange={setTeamSearch}
            teamTablePage={teamTablePage}
            teamTableRowsPerPage={teamTableRowsPerPage}
            onTeamTablePageChange={setTeamTablePage}
            onTeamTableRowsPerPageChange={(v) => {
              setTeamTableRowsPerPage(v);
              setTeamTablePage(0);
            }}
            agentCallReport={agentCallReport}
            monthlySales={adminData.monthlySales ?? []}
          />
        )}

        {/* —— CLOSER DASHBOARD —— */}
        {isCloser && (
          <CloserDashboard
            showFilters={filtersOpen}
            loading={loading}
            closerData={closerData}
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onApply={loadCloserDashboard}
            onClearFilters={clearCloserFilters}
          />
        )}

        {/* —— DEFAULT (e.g. Team Lead or other roles) —— */}
        {!isAdmin && !isCloser && !isLeadGen && !isSalesLead && (
          <DefaultDashboard
            showFilters={filtersOpen}
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onApply={loadDefaultDashboard}
            onClearFilters={clearDefaultFilters}
            totalDbaUnderwriting={totalDbaUnderwriting}
            totalDbaPending={totalDbaPending}
            totalDbaSalesPending={totalDbaSalesPending}
            totalDbaComplete={totalDbaComplete}
            totalUsers={totalUsers}
            loading={loading}
            onNavigate={navigate}
          />
        )}
      </Container>
      </DashboardDrilldownContext.Provider>
    </PageLayout>
  );
};

export default Dashboard;
