import {getZoomBounds, clampZoom, stepZoom} from '../src/utils/zoom';

test('starts at device neutral zoom and clamps to device limits', () => {
  const bounds = getZoomBounds({minZoom: 0.5, maxZoom: 5, neutralZoom: 1});
  expect(clampZoom(null, bounds)).toBe(1);
  expect(clampZoom(100, bounds)).toBe(5);
  expect(clampZoom(0, bounds)).toBe(0.5);
  expect(stepZoom(5, 1, bounds)).toBe(5);
  expect(stepZoom(0.5, -1, bounds)).toBe(0.5);
  expect(stepZoom(null, 1, bounds)).toBe(1.25);
});

test('caps extreme digital zoom and handles missing or fixed zoom metadata', () => {
  expect(getZoomBounds({minZoom: 1, maxZoom: 100, neutralZoom: 2})).toEqual({min: 1, max: 16, neutral: 2});
  expect(getZoomBounds(null)).toEqual({min: 1, max: 1, neutral: 1});
});
