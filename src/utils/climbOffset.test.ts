import { expect, test } from 'vitest';
import { climbOffset, climbSize } from './climbOffset';

const top = { x: 10, y: 10 };
const bottom = { x: 13, y: 14 };

test('keeps the bottom away from the top, in its true direction', () => {
  const offset = climbOffset(top, bottom, 1, 50);
  expect(offset.x).toBeCloseTo(30);
  expect(offset.y).toBeCloseTo(40);
});

test('puts the bottom on its true spot once that is far enough', () => {
  const offset = climbOffset(top, bottom, 20, 50);
  expect(offset.x).toBeCloseTo(60);
  expect(offset.y).toBeCloseTo(80);
});

test('goes straight down when both ends are on one spot', () => {
  expect(climbOffset(top, top, 8, 30)).toEqual({ x: 0, y: 30 });
});

test('a climb is small on the whole map and grows while zooming in', () => {
  const sizes = [-3, -2.25, -1.5, -0.5, 0, 3].map((zoom) => climbSize(zoom, 28));
  const lengths = sizes.map(({ minLength }) => minLength);
  expect(lengths).toEqual([...lengths].sort((a, b) => a - b));
  expect(sizes[0]).toEqual(sizes[1]);
  expect(sizes[4]).toEqual(sizes[5]);
  // Even at its smallest, some rope shows between the two badges.
  const { minLength, bottom } = climbSize(-3, 28);
  expect(minLength).toBeGreaterThan(14 + 14 * bottom + 4);
});
