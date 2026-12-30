/**
 * Query params for /invoices (list, show, create) — matches backend relation indexes.
 */
export const INVOICE_RELATIONS = [
  'author',
  'order.lead',
  'currency',
  'account',
  'paymentType',
  'account.paymentType',
  'order.orderServices.service',
  'brand',
];

export const buildInvoiceRelationParams = ({ includeAllocations = false } = {}) => {
  const relations = includeAllocations
    ? [...INVOICE_RELATIONS, 'allocations.payment']
    : INVOICE_RELATIONS;

  return relations.reduce((acc, rel, i) => {
    acc[`relations[${i}]`] = rel;
    return acc;
  }, {});
};
