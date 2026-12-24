import {detectQRType} from '../src/utils/qrTypeDetector';
test('does not misclassify an email or text mentioning a domain as a link', () => {
  expect(detectQRType('person@example.com').type).toBe('email');
  expect(detectQRType('mailto:person@example.com').type).toBe('email');
  expect(detectQRType('visit example.com later').type).toBe('text');
  expect(detectQRType('https://example.com/path').type).toBe('url');
  expect(detectQRType('example.com').type).toBe('url');
  expect(detectQRType('ftp://example.com').type).toBe('text');
});
