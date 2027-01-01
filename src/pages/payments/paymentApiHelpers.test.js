import { buildPaymentRelationParams } from './paymentApiHelpers';

describe('buildPaymentRelationParams', () => {
  it('loads invoice payment type for payment details', () => {
    expect(Object.values(buildPaymentRelationParams())).toContain(
      'invoice.paymentType',
    );
  });
});
