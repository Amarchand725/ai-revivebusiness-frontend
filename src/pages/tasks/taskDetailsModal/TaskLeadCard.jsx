import React from 'react';
import { Box, Card, CardContent, Grid, Typography } from '@mui/material';
import AttachmentPreview from './AttachmentPreview';

const fields = [
  ['Name', 'name'],
  ['Business name', 'dba_name'],
  ['Email', 'email'],
  ['Phone', 'phone'],
  ['Address', 'address'],
  ['Created', 'created_at'],
];

export default function TaskLeadCard({ lead, onDownload, downloadingId }) {
  if (!lead) return null;

  const attachments = Array.isArray(lead.attachments) ? lead.attachments : [];

  return (
    <Card variant="outlined" sx={{ mb: 2.5, borderRadius: 2 }}>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2, fontSize: 17 }}>
          Lead information
        </Typography>
        <Grid container spacing={2}>
          {fields.map(([label, key]) => (
            <Grid item xs={12} sm={6} key={key}>
              <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{lead[key] || '—'}</Typography>
            </Grid>
          ))}
          <Grid item xs={12}>
            <Typography variant="caption" color="text.secondary" display="block">Description</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{lead.description || '—'}</Typography>
          </Grid>
        </Grid>

        <Typography variant="subtitle2" sx={{ mt: 3, mb: 1.25 }}>
          Lead attachments ({attachments.length})
        </Typography>
        {attachments.length ? (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
            {attachments.map((attachment, index) => {
              const key = attachment?.id ?? attachment?.path ?? index;
              return (
                <AttachmentPreview
                  key={key}
                  attachment={attachment}
                  onDownload={onDownload}
                  downloading={downloadingId === key}
                />
              );
            })}
          </Box>
        ) : (
          <Typography variant="body2" color="text.secondary">No lead attachments found.</Typography>
        )}
      </CardContent>
    </Card>
  );
}
