import React from 'react';
import { Typography, Grid } from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import ReceiptIcon from '@mui/icons-material/Receipt';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import UndoIcon from '@mui/icons-material/Undo';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import TimelapseIcon from '@mui/icons-material/Timelapse';
import ScheduleIcon from '@mui/icons-material/Schedule';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import StatCard from './StatCard';
import { formatCurrency, formatNum } from './dashboardUtils';

/** Lead -> order -> invoice -> payment figures returned as `sales` by GET /dashboards. */
const SALES_ITEMS = [
  { key: 'revenue', label: 'Revenue Collected', Icon: AttachMoneyIcon, color: 'success', money: true, subtitle: 'Payments received in period', drilldown: { module: 'invoices', metric: 'revenue' } },
  { key: 'invoiced_amount', label: 'Invoiced', Icon: ReceiptIcon, color: 'primary', money: true, subtitle: 'On orders placed in period', drilldown: { module: 'invoices', metric: 'invoiced' } },
  { key: 'outstanding_amount', label: 'Outstanding', Icon: HourglassEmptyIcon, color: 'warning', money: true, subtitle: 'Unpaid invoice balance', drilldown: { module: 'invoices', metric: 'outstanding' } },
  { key: 'refunds', label: 'Refunds / Chargebacks', Icon: UndoIcon, color: 'error', money: true, drilldown: { module: 'invoices', metric: 'refunds' } },
  { key: 'orders_total', label: 'Orders Placed', Icon: ShoppingCartIcon, color: 'primary', drilldown: { module: 'orders', metric: 'total' } },
  { key: 'orders_paid', label: 'Paid Orders', Icon: CheckCircleIcon, color: 'success', drilldown: { module: 'orders', metric: 'paid' } },
  { key: 'orders_partial', label: 'Partially Paid Orders', Icon: TimelapseIcon, color: 'info', drilldown: { module: 'orders', metric: 'partial' } },
  { key: 'orders_unpaid', label: 'Unpaid Orders', Icon: ScheduleIcon, color: 'warning', drilldown: { module: 'orders', metric: 'unpaid' } },
  { key: 'average_order_value', label: 'Avg. Order Value', Icon: TrendingUpIcon, color: 'secondary', money: true, drilldown: { module: 'orders', metric: 'total' } },
];

const DashboardSalesCards = ({ sales, loading, title = 'Orders & revenue' }) => {
  const data = sales ?? {};

  return (
    <>
      <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>
        {title}
      </Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {SALES_ITEMS.map(({ key, label, Icon, color, money, subtitle, drilldown }) => (
          <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={key} sx={{ minWidth: 0 }}>
            <StatCard
              title={label}
              value={money ? formatCurrency(data[key] ?? 0) : formatNum(data[key])}
              icon={<Icon />}
              color={color}
              subtitle={subtitle}
              drilldown={drilldown}
              loading={loading}
            />
          </Grid>
        ))}
      </Grid>
    </>
  );
};

export default DashboardSalesCards;
