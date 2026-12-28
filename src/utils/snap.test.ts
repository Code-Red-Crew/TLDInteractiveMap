import { expect, test } from 'vitest';
import { snapTo } from './snap';

test('goes to the nearest step', () => {
  expect([7, 8, 22.4, -8, 352.6].map((turn) => snapTo(turn, 15))).toEqual([0, 15, 15, -15, 360]);
  expect([0.74, 0.76, 12.3].map((metres) => snapTo(metres, 0.5))).toEqual([0.5, 1, 12.5]);
  expect(snapTo(0.34, 0.1)).toBe(0.3);
});
