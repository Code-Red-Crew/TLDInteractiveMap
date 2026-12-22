import { expect, test } from 'vitest';
import { scaleBarMetres } from './scaleBar';

test.each([
  ['the longest length that fits', 20, 120, 5],
  ['a length that fits exactly', 24, 120, 5],
  ['long lengths on small plans', 2, 120, 50],
  ['the shortest length when none fits', 1000, 120, 0.5],
])('picks %s', (_, pixelsPerMetre, maxPixels, metres) => {
  expect(scaleBarMetres(pixelsPerMetre, maxPixels)).toBe(metres);
});
