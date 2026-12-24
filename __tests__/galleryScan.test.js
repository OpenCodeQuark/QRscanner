import {interpretGalleryScan} from '../src/utils/galleryScan';

test('handles picker cancellation and no QR code', () => {
  expect(interpretGalleryScan(null)).toEqual({status: 'cancelled'});
  expect(interpretGalleryScan([])).toEqual({status: 'not-found'});
  expect(interpretGalleryScan(['', ' ', null])).toEqual({status: 'not-found'});
});

test('preserves QR content and deduplicates identical codes', () => {
  const value = 'upi://pay?pa=example@bank&am=10';
  expect(interpretGalleryScan([value, value])).toEqual({status: 'success', value});
});

test('requires an unambiguous QR code', () => {
  expect(interpretGalleryScan(['first', 'second'])).toEqual({status: 'multiple'});
  expect(() => interpretGalleryScan('invalid')).toThrow();
});
