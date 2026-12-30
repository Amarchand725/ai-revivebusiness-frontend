import React from 'react';
import { Grid, Card, CardContent, Typography, Box, Collapse } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import ScheduleIcon from '@mui/icons-material/Schedule';
import AssessmentIcon from '@mui/icons-material/Assessment';
import HappyIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';
import { Doughnut } from 'react-chartjs-2';
import StatCard from './StatCard';
import DashboardFilters from './DashboardFilters';
import DashboardSalesCards from './DashboardSalesCards';
import { formatNum, formatPercent } from './dashboardUtils';

const doughnutOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } };

function ChartCard({ title, data, emptyText }) {
  const hasData = data.datasets[0].data.some((v) => Number(v) > 0);
  return (
    <Card sx={{ overflow: 'hidden', height: '100%' }}><CardContent>
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>{title}</Typography>
      <Box sx={{ height: { xs: 220, sm: 260 }, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {hasData ? <Doughnut data={data} options={doughnutOptions} /> : (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', px: 2 }}>{emptyText}</Typography>
        )}
      </Box>
    </CardContent></Card>
  );
}

export default function CloserDashboard(props) {
  const {
    showFilters,
    loading,
    closerData,
    dateFrom,
    dateTo,
    onDateFromChange,
    onDateToChange,
    onApply,
    onClearFilters,
  } = props;
  const data = closerData ?? {};
  const sales = data.sales ?? {};
  const leadsData = {
    labels: ['In process', 'Declined', 'Converted'],
    datasets: [{
      data: [formatNum(data.leads_in_process), formatNum(data.leads_declined), formatNum(data.sales_generated)],
      backgroundColor: ['#1976d2', '#ed6c02', '#2e7d32'],
      borderWidth: 0,
    }],
  };
  const ordersData = {
    labels: ['Paid', 'Partially paid', 'Unpaid'],
    datasets: [{
      data: [formatNum(sales.orders_paid), formatNum(sales.orders_partial), formatNum(sales.orders_unpaid)],
      backgroundColor: ['#2e7d32', '#0288d1', '#ed6c02'],
      borderWidth: 0,
    }],
  };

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

      <DashboardSalesCards sales={sales} loading={loading} title="Your orders & revenue" />

      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>
        Your leads
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Total Leads Assigned" drilldown={{ module: 'leads', metric: 'total' }} value={formatNum(data.total_leads_assigned ?? data.leads_assigned)} icon={<PeopleIcon />} color="primary" loading={loading} subtitle="Assigned to you" /></Grid>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Leads In Process" drilldown={{ module: 'leads', metric: 'status', status: 'In Process' }} value={formatNum(data.leads_in_process ?? data.in_process)} icon={<ScheduleIcon />} color="info" loading={loading} /></Grid>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Leads Declined" drilldown={{ module: 'leads', metric: 'status', status: 'Declined' }} value={formatNum(data.leads_declined ?? data.declined)} icon={<AssessmentIcon />} color="warning" loading={loading} /></Grid>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Sales Generated" drilldown={{ module: 'leads', metric: 'converted' }} value={formatNum(data.sales_generated ?? data.sales)} icon={<HappyIcon />} color="success" loading={loading} subtitle="Leads with paid orders" /></Grid>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Conversion Ratio" value={formatPercent(data.conversion_ratio ?? data.conversion_rate)} icon={<TrendingUpIcon />} color="primary" loading={loading} /></Grid>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Pending Follow-ups" drilldown={{ module: 'leads', metric: 'followups' }} value={formatNum(data.pending_follow_ups ?? data.pending_followups)} icon={<ScheduleIcon />} color="info" loading={loading} /></Grid>
        <Grid item xs={12} sm={6} md={4} lg={3} xl sx={{ minWidth: 0 }}><StatCard title="Overdue Tickets" drilldown={{ module: 'leads', metric: 'overdue' }} value={formatNum(data.overdue_tickets ?? data.overdue ?? 0)} icon={<WarningIcon />} color="error" loading={loading} subtitle="Not seen in 2+ weeks" /></Grid>
      </Grid>
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={6} sx={{ minWidth: 0 }}>
          <ChartCard title="Lead status breakdown" data={leadsData} emptyText="No lead activity for the selected period." />
        </Grid>
        <Grid item xs={12} lg={6} sx={{ minWidth: 0 }}>
          <ChartCard title="Order payment status" data={ordersData} emptyText="No orders placed in the selected period." />
        </Grid>
      </Grid>
    </>
  );
}
