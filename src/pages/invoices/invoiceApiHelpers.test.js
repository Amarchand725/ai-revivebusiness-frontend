import { buildInvoiceRelationParams } from './invoiceApiHelpers';

describe('buildInvoiceRelationParams', () => {
  it('omits payment allocations from list and edit requests by default', () => {
    expect(Object.values(buildInvoiceRelationParams())).not.toContain(
      'allocations.payment',
    );
  });

  it('includes payment allocations for invoice detail requests', () => {
    expect(
      Object.values(buildInvoiceRelationParams({ includeAllocations: true })),
    ).toContain('allocations.payment');
  });
});
