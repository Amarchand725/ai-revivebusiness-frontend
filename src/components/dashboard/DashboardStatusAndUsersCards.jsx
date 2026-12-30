import React from 'react';
import { Typography, Grid } from '@mui/material';
import { Assessment as AssessmentIcon, People as PeopleIcon } from '@mui/icons-material';
import StatCard from './StatCard';
import { formatNum, toTitleCase } from './dashboardUtils';

const DashboardStatusAndUsersCards = ({ statusList, totalUsers, loading }) => (
  <>
    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' , display: 'none'}}>
      DBA Summary
    </Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}> 
      {statusList.map((s) => (
        <Grid item xs={12} sm={6} md={4} lg={3} xl={2} key={s.uuid || s.id || s.name} sx={{ minWidth: 0 }}>
          <StatCard
            title={toTitleCase(s.name)}
            value={formatNum(s.dbas_count)}
            icon={<AssessmentIcon />}
            color="info"
            loading={loading}
          />
        </Grid>
      ))}
    </Grid>
    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1.5, color: 'text.secondary' }}>
      Total Users
    </Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}>

      <Grid item xs={12} sm={6} md={4} lg={3} sx={{ minWidth: 0 }}>
        <StatCard
          title="Total Users"
          value={formatNum(totalUsers)}
          icon={<PeopleIcon />}
          color="primary"
          loading={loading}
          drilldown={{ module: 'users', metric: 'active' }}
        />
      </Grid>
    </Grid>

  </>
);

export default DashboardStatusAndUsersCards;
