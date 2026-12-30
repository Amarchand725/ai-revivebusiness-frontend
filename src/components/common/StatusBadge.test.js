import { formatStatusLabel, getStatusColor } from './StatusBadge';

describe('StatusBadge helpers', () => {
  test('distinguishes unpaid from paid', () => {
    expect(getStatusColor('unpaid')).toBe('warning');
    expect(getStatusColor('paid')).toBe('success');
  });

  test('normalizes common status formats', () => {
    expect(getStatusColor('in-process')).toBe('info');
    expect(getStatusColor('chargeback')).toBe('error');
    expect(formatStatusLabel('partially_paid')).toBe('Partially Paid');
  });

  test('accepts status objects and empty values', () => {
    expect(getStatusColor({ name: 'Approved' })).toBe('success');
    expect(formatStatusLabel({ name: 'on_hold' })).toBe('On Hold');
    expect(formatStatusLabel(null)).toBe('—');
  });
});
