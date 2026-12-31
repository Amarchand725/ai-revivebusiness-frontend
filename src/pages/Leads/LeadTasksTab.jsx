import React from 'react';
import { Alert, Button, Card, CardContent, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';

export default function LeadTasksTab({ tasks, onViewTask }) {
  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>Tasks ({tasks.length})</Typography>
        {tasks.length === 0 ? <Alert severity="info">No tasks are linked to this lead.</Alert> : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table size="small" aria-label="Lead tasks">
              <TableHead>
                <TableRow>
                  <TableCell>Task</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Service</TableCell>
                  <TableCell>Responsible</TableCell>
                  <TableCell>Parent task</TableCell>
                  <TableCell>Deadline</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>{task.title || '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">{task.reference_code || '—'}</Typography>
                    </TableCell>
                    <TableCell><Chip size="small" variant="outlined" label={task.status?.name || '—'} /></TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{task.priority || '—'}</TableCell>
                    <TableCell>{task.service?.name || '—'}</TableCell>
                    <TableCell>{task.responsible?.name || task.responsible?.username || 'Unassigned'}</TableCell>
                    <TableCell>{task.parent?.title || '—'}</TableCell>
                    <TableCell>{task.deadline ? String(task.deadline).replace('T', ' ').slice(0, 16) : '—'}</TableCell>
                    <TableCell align="right"><Button size="small" onClick={() => onViewTask(task.id)}>View</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
}
