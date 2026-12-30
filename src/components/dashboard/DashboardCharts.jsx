import React, { useMemo } from 'react';
import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import { Bar, Doughnut } from 'react-chartjs-2';
import { formatNum } from './dashboardUtils';

const SUMMARY_CHART_ITEMS = [
  { key: 'approved', label: 'Approved', color: '#4caf50' },
  { key: 'on_hold', label: 'On Hold', color: '#ff9800' },
  { key: 'declined', label: 'Declined', color: '#f44336' },
  { key: 'not_interested', label: 'Not Interested', color: '#ff5722' },
  { key: 'follow_up', label: 'Follow Up', color: '#2196f3' },
  { key: 'in_process', label: 'In Process', color: '#1976d2' },
  { key: 'pending', label: 'Pending', color: '#03a9f4' },
];

export default function DashboardCharts({ teamsMetrics, adminData }) {
  const summary = useMemo(() => adminData?.summary ?? {}, [adminData?.summary]);
  const barLabels = teamsMetrics.map((t) => t.name ?? t.team_name ?? '—');
  const barData = {
    labels: barLabels,
    datasets: [
      { label: 'Total Leads', data: teamsMetrics.map((t) => formatNum(t.total_leads ?? t.leads_count)), backgroundColor: 'rgba(25, 118, 210, 0.75)', borderRadius: 6 },
      { label: 'Leads In Process', data: teamsMetrics.map((t) => formatNum(t.leads_in_process ?? t.in_process)), backgroundColor: 'rgba(2, 136, 209, 0.6)', borderRadius: 6 },
      { label: 'Sales (Paid Orders)', data: teamsMetrics.map((t) => formatNum(t.sales_generated)), backgroundColor: 'rgba(46, 125, 50, 0.75)', borderRadius: 6 },
    ],
  };
  const barOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } };

  const leadsStatusData = useMemo(() => {
    const labels = [];
    const data = [];
    const backgroundColor = [];
    SUMMARY_CHART_ITEMS.forEach(({ key, label, color }) => {
      const val = Number(summary[key]) || 0;
      if (val > 0) {
        labels.push(label);
        data.push(val);
        backgroundColor.push(color);
      }
    });
    if (data.length === 0) return null;
    return {
      labels,
      datasets: [{ data, backgroundColor, borderWidth: 0 }],
    };
  }, [summary]);

  const hasLeadsStatus = leadsStatusData && leadsStatusData.datasets[0].data.some((v) => v > 0);

  return (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid item xs={12} lg={7} sx={{ minWidth: 0 }}>
        <Card sx={{ overflow: 'hidden' }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Team performance</Typography>
            <Box sx={{ height: { xs: 240, sm: 280 }, minWidth: 0 }}><Bar data={barData} options={barOptions} /></Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} lg={5} sx={{ minWidth: 0 }}>
        <Card sx={{ overflow: 'hidden' }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>Leads status (selected period)</Typography>
            <Box sx={{ height: { xs: 240, sm: 280 }, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {hasLeadsStatus && leadsStatusData ? (
                <Doughnut
                  data={leadsStatusData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } },
                    cutout: '55%',
                  }}
                />
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', px: 2 }}>
                  No leads breakdown for the selected period. Apply a date range or check back when data is available.
                </Typography>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}
