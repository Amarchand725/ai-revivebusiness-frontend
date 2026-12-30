/**
 * Shared constants for DBA/Merchant list pages.
 * Centralizes relations and param config to avoid repetition.
 */
export const DBA_RELATIONS = [
  'legalInformation',
  'merchant',
  'bankAccount',
  'dbaOwners',
  'attributes',
  'lastStatusLog',
  'users',
  'equipments',
];

export const DBA_RELATIONS_COMPLETE = [
  'legalInformation',
  'merchant',
  'bankAccount',
  'dbaOwners',
  'attributes',
  'lastStatusLog',
  'users',
  'equipments.manufacturer',
];

export const DBA_STATUS = {
  UNDER_WRITING: 'under-writing',
  PENDING: 'pending',
  COMPLETE: 'complete',
};

export const DBA_TYPE = {
  NORMAL: 'normal',
  SALES: 'sales',
};
