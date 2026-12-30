import React from 'react';
import { Chip } from '@mui/material';

const STATUS_COLORS = {
  active: 'success',
  approved: 'success',
  complete: 'success',
  completed: 'success',
  paid: 'success',
  success: 'success',
  upcoming: 'info',
  processing: 'info',
  in_process: 'info',
  'in process': 'info',
  partial: 'info',
  partially_paid: 'info',
  sent: 'info',
  pending: 'warning',
  unpaid: 'warning',
  draft: 'warning',
  follow_up: 'warning',
  'follow up': 'warning',
  on_hold: 'warning',
  'on hold': 'warning',
  rescheduled: 'warning',
  inactive: 'default',
  cancelled: 'error',
  canceled: 'error',
  chargeback: 'error',
  declined: 'error',
  failed: 'error',
  missed: 'error',
  refunded: 'error',
  voided: 'error',
};

export const formatStatusLabel = (value) => {
  const label = typeof value === 'object'
    ? value?.name ?? value?.label ?? value?.value
    : value;
  const normalized = String(label ?? '').trim();
  if (!normalized) return '—';
  return normalized
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

export const getStatusColor = (value) => {
  const label = typeof value === 'object'
    ? value?.name ?? value?.label ?? value?.value
    : value;
  const normalized = String(label ?? '').trim().toLowerCase().replace(/-/g, '_');
  return STATUS_COLORS[normalized] ?? STATUS_COLORS[normalized.replace(/_/g, ' ')] ?? 'default';
};

const StatusBadge = ({ status, size = 'small', sx, ...props }) => (
  <Chip
    size={size}
    label={formatStatusLabel(status)}
    color={getStatusColor(status)}
    variant="filled"
    sx={{ fontWeight: 600, whiteSpace: 'nowrap', ...sx }}
    {...props}
  />
);

export default React.memo(StatusBadge);
