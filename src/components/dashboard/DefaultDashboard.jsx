import React from 'react';
import { Typography, Grid, Box, Button, Skeleton, Collapse } from '@mui/material';
import { Add as AddIcon, People as PeopleIcon, TrendingUp as TrendingUpIcon, Schedule as ScheduleIcon, AttachMoney as MoneyIcon } from '@mui/icons-material';
import StatCard from './StatCard';
import DashboardFilters from './DashboardFilters';
import { formatNum } from './dashboardUtils';

export default function DefaultDashboard({
  showFilters,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onApply,
  onClearFilters,
  totalDbaUnderwriting,
  totalDbaPending,
  totalDbaSalesPending,
  totalDbaComplete,
  totalUsers,
  loading,
  onNavigate,
}) {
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

      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>DBA status &amp; users</Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={6} lg={4} sx={{ minWidth: 0 }}>
          <StatCard title="Under writing" value={totalDbaUnderwriting} icon={<PeopleIcon />} color="primary" subtitle="Active merchants" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={4} sx={{ minWidth: 0 }}>
          <StatCard title="Pending" value={totalDbaPending} icon={<TrendingUpIcon />} color="warning" subtitle="Merchants added" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={4} sx={{ minWidth: 0 }}>
          <StatCard title="Sales pending" value={totalDbaSalesPending} icon={<ScheduleIcon />} color="info" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={4} sx={{ minWidth: 0 }}>
          <StatCard title="Complete" value={totalDbaComplete} icon={<MoneyIcon />} color="success" subtitle="This month" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={6} lg={4} sx={{ minWidth: 0 }}>
          <StatCard title="Total Users" value={totalUsers != null ? formatNum(totalUsers) : '—'} icon={<PeopleIcon />} color="info" subtitle="Platform users" loading={loading} />
        </Grid>
      </Grid>
      <Box sx={{ mb: 4, display: 'flex', gap: 2 }}>
        {loading ? (
          <>
            <Skeleton variant="rectangular" width={200} height={40} />
            <Skeleton variant="rectangular" width={180} height={40} />
          </>
        ) : (
          <>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => onNavigate('/create-merchant')} sx={{ bgcolor: 'primary.main' }}>Add New Merchant</Button>
            <Button variant="outlined" onClick={() => onNavigate('/in-underwriting')} sx={{ borderColor: 'primary.main', color: 'primary.main' }}>View Underwriting</Button>
          </>
        )}
      </Box>
    </>
  );
}
