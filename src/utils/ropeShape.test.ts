import { expect, test } from 'vitest';
import { ROPE_TWIST } from '../constants/ropes';
import { ropeShape } from './ropeShape';

test.each([
  ['right', 100],
  ['left', -100],
])('a rope to the %s hangs down', (_, x) => {
  const { curve, middle } = ropeShape({ x, y: 0 });
  expect(middle.x).toBeCloseTo(x / 2);
  expect(middle.y).toBeGreaterThan(5);
  expect(curve).toMatch(/^M0 0Q/);
  expect(curve).toMatch(new RegExp(`${x}.00 0.00$`));
});

test('a longer rope has more strands, not longer ones', () => {
  const strands = (length: number) => ropeShape({ x: length, y: 0 }).twist.split('M').length - 1;
  expect(strands(10 * ROPE_TWIST.spacing)).toBe(10);
  expect(strands(20 * ROPE_TWIST.spacing)).toBe(20);
});
