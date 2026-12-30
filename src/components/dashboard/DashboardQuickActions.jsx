import React from 'react';
import { Card, CardContent, Typography, Box, Button, Skeleton } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PeopleIcon from '@mui/icons-material/People';
import AssessmentIcon from '@mui/icons-material/Assessment';

export default function DashboardQuickActions({ loading, onNavigate }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Quick Actions</Typography>
        {loading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Skeleton variant="rectangular" height={40} />
            <Skeleton variant="rectangular" height={40} />
            <Skeleton variant="rectangular" height={40} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Button variant="outlined" fullWidth onClick={() => onNavigate('/create-merchant')} startIcon={<AddIcon />}>Add New Merchant</Button>
            <Button variant="outlined" fullWidth onClick={() => onNavigate('/in-underwriting')} startIcon={<PeopleIcon />}>Underwriting Applications</Button>
            <Button variant="outlined" fullWidth onClick={() => onNavigate('/pending')} startIcon={<AssessmentIcon />}>Pending Applications</Button>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
