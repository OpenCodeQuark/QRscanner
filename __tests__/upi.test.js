import {normalizeUpiUri, getUpiSummary} from '../src/utils/upi';
import {detectQRType, getTypeLabel} from '../src/utils/qrTypeDetector';

describe('UPI QR handling', () => {
  it('identifies payment QR before other URL types', () => {
    expect(detectQRType('upi://pay?pa=merchant@bank&pn=Local Shop').type).toBe('upi');
    expect(getTypeLabel('upi')).toBe('UPI Payment');
  });

  it('encodes spaces, ampersands and unicode in values', () => {
    expect(normalizeUpiUri('upi://pay?pa=merchant@bank&pn=Local Shop&tn=Tea & Snacks'))
      .toBe('upi://pay?pa=merchant%40bank&pn=Local%20Shop&tn=Tea%20%26%20Snacks');
  });

  it('does not double encode existing escaped parameters', () => {
    expect(normalizeUpiUri('upi://pay?pa=merchant%40bank&pn=Local%20Shop'))
      .toBe('upi://pay?pa=merchant%40bank&pn=Local%20Shop');
  });

  it('shows payee and requested amount before handoff', () => {
    expect(getUpiSummary('upi://pay?pa=merchant@bank&pn=Local Shop&am=25.50'))
      .toEqual({upiId: 'merchant@bank', payeeName: 'Local Shop', amount: '25.50', currency: 'INR'});
  });

  it('shows a static QR without an amount and decodes the payee name', () => {
    expect(getUpiSummary('upi://pay?pa=shop%40bank&pn=Local%20Shop'))
      .toEqual({upiId: 'shop@bank', payeeName: 'Local Shop', amount: '', currency: 'INR'});
  });

  it('rejects ambiguous duplicate payment parameters', () => {
    const ambiguous = 'upi://pay?pa=shop@bank&PA=other@bank';
    expect(normalizeUpiUri(ambiguous)).toBeNull();
    expect(getUpiSummary(ambiguous)).toBeNull();
    expect(normalizeUpiUri('upi://pay?pa=shop@bank&am=10&am=100')).toBeNull();
  });

  it('rejects malformed payment links', () => {
    expect(normalizeUpiUri('upi://pay?pn=Missing Payee')).toBeNull();
    expect(normalizeUpiUri('https://example.com')).toBeNull();
  });
});
