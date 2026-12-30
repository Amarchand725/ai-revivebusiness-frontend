import React from 'react';
import { Typography, Grid } from '@mui/material';
import { Event as EventIcon, Warning as WarningIcon, SentimentSatisfiedAlt as HappyIcon } from '@mui/icons-material';
import StatCard from './StatCard';
import { formatNum } from './dashboardUtils';

const MEETINGS_ITEMS = [
  { key: 'upcoming_meetings', label: 'Upcoming', icon: <EventIcon />, status: 'Upcoming' },
  { key: 'missed_meetings', label: 'Missed', icon: <WarningIcon />, status: 'Missed' },
  { key: 'rescheduled_meetings', label: 'Rescheduled', icon: <EventIcon />, status: 'Rescheduled' },
  { key: 'completed_meetings', label: 'Completed', icon: <HappyIcon />, status: 'Completed' },
];

const DashboardMeetingsCards = ({ meetingsData, loading }) => (
  <>
    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>
      Meetings
    </Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}>
      {MEETINGS_ITEMS.map(({ key, label, icon, status }) => (
        <Grid item xs={12} sm={6} md={3} key={key} sx={{ minWidth: 0 }}>
          <StatCard
            title={label}
            value={meetingsData[key] != null && meetingsData[key] !== '' ? formatNum(meetingsData[key]) : '0'}
            icon={icon}
            color="primary"
            loading={loading}
            drilldown={{ module: 'meetings', metric: status, label: `${label} meetings` }}
          />
        </Grid>
      ))}
    </Grid>
  </>
);

export default DashboardMeetingsCards;
