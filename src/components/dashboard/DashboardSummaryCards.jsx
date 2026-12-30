import React from 'react';
import { Typography, Grid } from '@mui/material';
// import AddIcon from '@mui/icons-material/Add';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';
import ScheduleIcon from '@mui/icons-material/Schedule';
import HappyIcon from '@mui/icons-material/SentimentSatisfiedAlt';
import StatCard from './StatCard';
import { formatNum } from './dashboardUtils';

const SUMMARY_ITEMS = [
  {
    key: "total_leads",
    label: "Total Leads",
    Icon: HappyIcon,
    color: "success",
    drilldown: { module: "leads", metric: "total" },
  },
  {
    key: "overdue_leads",
    label: "Total Overdue Leads",
    Icon: ScheduleIcon,
    color: "warning",
    drilldown: { module: "leads", metric: "overdue" },
  },

  {
    key: "in_process",
    label: "In Process",
    Icon: PeopleIcon,
    color: "primary",
    drilldown: { module: "leads", metric: "status", status: "In Process" },
  },
  {
    key: "follow_up",
    label: "Follow Up",
    Icon: ScheduleIcon,
    color: "info",
    drilldown: { module: "leads", metric: "status", status: "Follow Up" },
  },
  {
    key: "declined",
    label: "Declined",
    Icon: AssessmentIcon,
    color: "error",
    drilldown: { module: "leads", metric: "status", status: "Declined" },
  },
  {
    key: "sales_generated",
    label: "Sales Generated (Paid Orders)",
    Icon: TrendingUpIcon,
    color: "success",
    drilldown: { module: "leads", metric: "converted" },
  },
  {
    key: "not_interested",
    label: "Not Interested",
    Icon: AssessmentIcon,
    color: "warning",
    drilldown: { module: "leads", metric: "status", status: "Not Interested" },
  },

  // { key: 'approved', label: 'Approved', Icon: HappyIcon, color: 'success' },
  // { key: 'on_hold', label: 'On Hold', Icon: ScheduleIcon, color: 'warning' },
  // { key: 'pending', label: 'Pending', Icon: ScheduleIcon, color: 'info' },
  // { key: 'new_lead', label: 'New Lead', Icon: AddIcon, color: 'primary' },
];

const DashboardSummaryCards = ({ summary, loading }) => (
  <>
    <Typography
      variant="subtitle1"
      fontWeight={600}
      sx={{ mb: 1.5, color: "text.secondary" }}
    >
      Leads summary
    </Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {SUMMARY_ITEMS.map(({ key, label, Icon, color, drilldown }) => (
        <Grid
          item
          xs={12}
          sm={6}
          md={4}
          lg={3}
          xl={2}
          key={key}
          sx={{ minWidth: 0 }}
        >
          <StatCard
            title={label}
            value={
              summary[key] != null && summary[key] !== ""
                ? formatNum(summary[key])
                : "—"
            }
            icon={<Icon />}
            color={color}
            loading={loading}
            drilldown={drilldown}
          />
        </Grid>
      ))}
    </Grid>
  </>
);

export default DashboardSummaryCards;
