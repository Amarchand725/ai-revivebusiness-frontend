import React from 'react';
import { Typography, Grid } from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import TodayIcon from '@mui/icons-material/Today';
import StatCard from './StatCard';
import { formatNum } from './dashboardUtils';
import { formatTaskStatusLabel } from '../../pages/tasks/taskApiHelpers';

const TASK_SUMMARY_ITEMS = [
  { key: 'total_count', label: 'Total Tasks', Icon: AssignmentIcon, color: 'primary', metric: 'total' },
  { key: 'pending', label: formatTaskStatusLabel('pending'), Icon: PendingActionsIcon, color: 'warning', metric: 'pending' },
  { key: 'in_progress', label: formatTaskStatusLabel('in_progress'), Icon: PlayCircleOutlineIcon, color: 'info', metric: 'in_progress' },
  { key: 'completed', label: formatTaskStatusLabel('completed'), Icon: CheckCircleOutlineIcon, color: 'success', metric: 'completed' },
  { key: 'cancelled', label: formatTaskStatusLabel('cancelled'), Icon: CancelOutlinedIcon, color: 'error', metric: 'cancelled' },
  { key: 'closed', label: formatTaskStatusLabel('closed'), Icon: LockOutlinedIcon, color: 'default', metric: 'closed' },
  { key: 'today_deadline', label: "Today's Deadline", Icon: TodayIcon, color: 'secondary', metric: 'today_deadline' },
];

const DashboardTaskSummaryCards = ({ taskSummary, loading }) => (
  <>
    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>
      Tasks summary
    </Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {TASK_SUMMARY_ITEMS.map(({ key, label, Icon, color, metric }) => (
        <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={key} sx={{ minWidth: 0 }}>
          <StatCard
            title={label}
            value={
              taskSummary?.[key] != null && taskSummary[key] !== ''
                ? formatNum(taskSummary[key])
                : '0'
            }
            icon={<Icon />}
            color={color}
            loading={loading}
            drilldown={{ module: 'tasks', metric }}
          />
        </Grid>
      ))}
    </Grid>
  </>
);

export default DashboardTaskSummaryCards;
