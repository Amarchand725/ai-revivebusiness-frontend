import React, { useMemo } from 'react';
import { Card, CardContent, Typography, Box, Skeleton } from '@mui/material';
import { Doughnut } from 'react-chartjs-2';

/** Lowercase status label → slice color (aligned with admin summary chart palette) */
const STATUS_HEX = {
  'new lead': '#00bcd4',
  pending: '#ff9800',
  'in process': '#1976d2',
  'follow up': '#9c27b0',
  meeting: '#0288d1',
  'not interested': '#ff5722',
  declined: '#f44336',
  'sale generated': '#4caf50',
  'on hold': '#90a4ae',
  approved: '#4caf50',
  overdue: '#d32f2f',
  default: '#78909c',
};

function colorForStatus(label) {
  const k = String(label ?? '')
    .trim()
    .toLowerCase();
  return STATUS_HEX[k] || STATUS_HEX.default;
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'bottom' } },
  cutout: '55%',
};

/**
 * Doughnut chart from `leads_by_status` (same visual as admin "Leads status" chart).
 * Optional `overdue` adds a slice when greater than 0 (API top-level overdue).
 */
export default function DashboardLeadStatusChart({
  leadsByStatus = [],
  overdue = 0,
  loading,
  title = 'Leads status (selected period)',
}) {
  const chartData = useMemo(() => {
    const labels = [];
    const data = [];
    const backgroundColor = [];

    const list = Array.isArray(leadsByStatus) ? leadsByStatus : [];
    const hasOverdueSlice = list.some(
      (item) =>
        String(item?.status ?? item?.name ?? '')
          .trim()
          .toLowerCase() === 'overdue'
    );

    list.forEach((item) => {
      const label = item?.status ?? item?.name ?? '—';
      const val = Number(item?.total ?? item?.count ?? 0) || 0;
      if (val <= 0) return;
      labels.push(label);
      data.push(val);
      backgroundColor.push(colorForStatus(label));
    });

    const od = Number(overdue) || 0;
    if (od > 0 && !hasOverdueSlice) {
      labels.push('Overdue');
      data.push(od);
      backgroundColor.push(STATUS_HEX.overdue);
    }

    if (!labels.length) return null;
    return {
      labels,
      datasets: [{ data, backgroundColor, borderWidth: 0 }],
    };
  }, [leadsByStatus, overdue]);

  const hasData = chartData && chartData.datasets[0].data.length > 0;

  return (
    <Card sx={{ overflow: 'hidden', height: '100%' }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
          {title}
        </Typography>
        <Box
          sx={{
            height: { xs: 240, sm: 280 },
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {loading ? (
            <Skeleton variant="rounded" width="100%" sx={{ height: { xs: 240, sm: 280 }, borderRadius: 1 }} />
          ) : hasData ? (
            <Doughnut data={chartData} options={doughnutOptions} />
          ) : (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', px: 2 }}>
              No leads breakdown for the selected period. Apply a date range or check back when data is available.
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
