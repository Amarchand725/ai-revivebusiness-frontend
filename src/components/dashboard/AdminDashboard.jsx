import React from 'react';
import { Collapse } from '@mui/material';
import DashboardFilters from './DashboardFilters';
import DashboardSummaryCards from './DashboardSummaryCards';
import DashboardSalesCards from './DashboardSalesCards';
import DashboardTaskSummaryCards from './DashboardTaskSummaryCards';
import DashboardMeetingsCards from './DashboardMeetingsCards';
import DashboardStatusAndUsersCards from './DashboardStatusAndUsersCards';
import DashboardCharts from './DashboardCharts';
import DashboardTeamsTable from './DashboardTeamsTable';
import DashboardAgentCallReports from './DashboardAgentCallReports';
import DashboardMonthlySalesTable from './DashboardMonthlySalesTable';

export default function AdminDashboard({
  showFilters,
  loading,
  dateFrom,
  dateTo,
  teamFilterId,
  teams,
  onDateFromChange,
  onDateToChange,
  onTeamChange,
  onApply,
  onClearFilters,
  onTeamOpen,
  teamsLoading,
  summary,
  sales,
  taskSummary,
  meetingsData,
  statusList,
  totalUsers,
  adminData,
  teamsMetrics,
  teamSearch,
  onTeamSearchChange,
  teamTablePage,
  teamTableRowsPerPage,
  onTeamTablePageChange,
  onTeamTableRowsPerPageChange,
  agentCallReport,
  monthlySales,
}) {
  return (
    <>
      <Collapse in={Boolean(showFilters)} unmountOnExit>
        <DashboardFilters
          dateFrom={dateFrom}
          dateTo={dateTo}
          teamFilterId={teamFilterId}
          teams={teams}
          onDateFromChange={onDateFromChange}
          onDateToChange={onDateToChange}
          onTeamChange={onTeamChange}
          onApply={onApply}
          onClearFilters={onClearFilters}
          onTeamOpen={onTeamOpen}
          teamsLoading={teamsLoading}
        />
      </Collapse>
      <DashboardSalesCards sales={sales} loading={loading} />
      <DashboardTaskSummaryCards taskSummary={taskSummary} loading={loading} />
      <DashboardSummaryCards summary={summary} loading={loading} />
      <DashboardStatusAndUsersCards statusList={statusList} totalUsers={totalUsers} loading={loading} />
      <DashboardMeetingsCards meetingsData={meetingsData} loading={loading} />
      <DashboardCharts teamsMetrics={teamsMetrics} adminData={adminData} />
      <DashboardTeamsTable
        teamsMetrics={teamsMetrics}
        loading={loading}
        search={teamSearch}
        onSearchChange={onTeamSearchChange}
        page={teamTablePage}
        rowsPerPage={teamTableRowsPerPage}
        onPageChange={onTeamTablePageChange}
        onRowsPerPageChange={onTeamTableRowsPerPageChange}
      />
      <DashboardAgentCallReports agentCallReport={agentCallReport} />
      <DashboardMonthlySalesTable monthlySales={monthlySales} loading={loading} />
    </>
  );
}
