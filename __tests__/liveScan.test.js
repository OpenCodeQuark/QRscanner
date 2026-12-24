import {firstScannableValue} from '../src/utils/liveScan';

test('ignores empty camera frames and invalid values', () => {
  expect(firstScannableValue(null)).toBeNull();
  expect(firstScannableValue([])).toBeNull();
  expect(firstScannableValue([{}, {value: ''}, {value: 123}])).toBeNull();
});

test('returns the first valid barcode without modifying its payload', () => {
  expect(firstScannableValue([{}, {value: '  text  '}, {value: 'next'}])).toBe('  text  ');
});
