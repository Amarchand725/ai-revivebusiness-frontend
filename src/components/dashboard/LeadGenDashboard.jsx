import React from 'react';
import { Collapse, Grid, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import EventIcon from '@mui/icons-material/Event';
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import StatCard from './StatCard';
import DashboardFilters from './DashboardFilters';
import DashboardLeadStatusChart from './DashboardLeadStatusChart';
import { formatNum } from './dashboardUtils';

const STATUS_COLORS = {
  'Pending': 'warning',
  'In Process': 'primary',
  'Follow up': 'secondary',
  'Meeting': 'primary',
  'Not Interested': 'warning',
  'Declined': 'error',
  'Sale Generated': 'success',
  'On Hold': 'info',
  'Approved': 'success',
};

const defaultIcon = <PeopleIcon />;

/** API meetings shape: { upcoming, completed, missed, rescheduled } */
const MEETINGS_ITEMS = [
  { key: 'upcoming', label: 'Upcoming', icon: <EventIcon />, color: 'primary' },
  { key: 'completed', label: 'Completed', icon: <CheckCircleIcon />, color: 'success' },
  { key: 'missed', label: 'Missed', icon: <WarningIcon />, color: 'error' },
  { key: 'rescheduled', label: 'Rescheduled', icon: <ScheduleIcon />, color: 'info' },
];

const isNewLeadStatus = (raw) =>
  String(raw ?? '')
    .trim()
    .toLowerCase() === 'new lead';

export default function LeadGenDashboard({
  showFilters,
  loading,
  totalLeads = 0,
  overdue = 0,
  convertedLeads = 0,
  leadsByStatus = [],
  meetings,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onApply,
  onClearFilters,
}) {
  const statusList = Array.isArray(leadsByStatus)
    ? leadsByStatus.filter((item) => !isNewLeadStatus(item?.status ?? item?.name))
    : [];
  const meetingsData = Array.isArray(meetings)
    ? meetings.reduce((result, item) => {
        const key = String(item?.title ?? '').toLowerCase().replace(' meetings', '').replaceAll(' ', '_');
        if (key) result[key] = item?.value ?? 0;
        return result;
      }, {})
    : meetings && typeof meetings === 'object' ? meetings : null;
  const showMeetings = Boolean(meetingsData);

  return (
    <>
      <Collapse in={Boolean(showFilters)} unmountOnExit>
        <DashboardFilters
          dateFrom={dateFrom}
          dateTo={dateTo}
          teamFilterId=""
          teams={[]}
          onDateFromChange={onDateFromChange}
          onDateToChange={onDateToChange}
          onTeamChange={() => {}}
          onApply={onApply}
          onClearFilters={onClearFilters}
          showTeam={false}
        />
      </Collapse>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4} lg={2} sx={{ minWidth: 0 }}>
          <StatCard
            title="Total Leads"
            drilldown={{ module: 'leads', metric: 'total' }}
            value={formatNum(totalLeads)}
            icon={defaultIcon}
            color="primary"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2} sx={{ minWidth: 0 }}>
          <StatCard
            title="Overdue"
            drilldown={{ module: 'leads', metric: 'overdue' }}
            value={formatNum(overdue)}
            icon={<WarningIcon />}
            color="error"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={4} lg={2} sx={{ minWidth: 0 }}>
          <StatCard
            title="Converted (Paid Orders)"
            drilldown={{ module: 'leads', metric: 'converted' }}
            value={formatNum(convertedLeads)}
            icon={<CheckCircleIcon />}
            color="success"
            loading={loading}
          />
        </Grid>
        {statusList.map((item) => {
          const status = item?.status ?? item?.name ?? '—';
          const total = item?.total ?? item?.value ?? item?.count ?? 0;
          const color = STATUS_COLORS[status] || 'primary';
          return (
            <Grid item xs={12} sm={6} md={4} lg={2} key={status} sx={{ minWidth: 0 }}>
              <StatCard
                title={status}
                drilldown={{ module: 'leads', metric: 'status', status }}
                value={formatNum(total)}
                icon={defaultIcon}
                color={color}
                loading={loading}
              />
            </Grid>
          );
        })}
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6} sx={{ minWidth: 0 }}>
          <DashboardLeadStatusChart
            leadsByStatus={leadsByStatus}
            overdue={overdue}
            loading={loading}
          />
        </Grid>
      </Grid>

      {showMeetings && (
        <>
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>
            Meetings
          </Typography>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            {MEETINGS_ITEMS.map(({ key, label, icon, color }) => (
              <Grid item xs={12} sm={6} md={3} lg={2} key={key} sx={{ minWidth: 0 }}>
                <StatCard
                  title={label}
                  drilldown={{ module: 'meetings', metric: label, label: `${label} meetings` }}
                  value={meetingsData[key] != null && meetingsData[key] !== '' ? formatNum(meetingsData[key]) : '0'}
                  icon={icon}
                  color={color}
                  loading={loading}
                />
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </>
  );
}
