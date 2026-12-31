import React from 'react';
import { Alert, Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import AttachmentPreview from './AttachmentPreview';

export default function TaskAttachmentsTab({ taskAttachments, handleDownloadAttachment, downloadingId }) {
  if (taskAttachments.length === 0) {
    return <Alert severity="info">No task attachments found.</Alert>;
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>File</TableCell>
            <TableCell>Created</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {taskAttachments.map((attachment, index) => {
            const key = attachment?.id ?? attachment?.attachment_id ?? index;
            return (
              <TableRow key={key}>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AttachmentPreview
                      attachment={attachment}
                      onDownload={handleDownloadAttachment}
                      downloading={downloadingId === key}
                    />
                  </Box>
                </TableCell>
                <TableCell>{attachment?.created_at ?? '—'}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
