import { expect, test } from 'vitest';
import { sameBytes } from './sameBytes';

const bytes = (...values: number[]) => Uint8Array.from(values).buffer;

test.each([
  ['the same', bytes(1, 2), bytes(1, 2), true],
  ['one differs', bytes(1, 2), bytes(1, 3), false],
  ['one has more', bytes(1, 2), bytes(1, 2, 3), false],
  ['both are empty', bytes(), bytes(), true],
])('%s', (_, a, b, areSame) => {
  expect(sameBytes(a, b)).toBe(areSame);
});
