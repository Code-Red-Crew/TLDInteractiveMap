import { expect, test } from 'vitest';
import { fillIn } from './fillIn';

test('takes the colours from both sides of a line', () => {
  // One row: dark, three covered, bright.
  const pixels = new Uint8ClampedArray([
    10, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 50, 0, 0, 255,
  ]);
  fillIn(pixels, new Uint8Array([0, 1, 1, 1, 0]), { width: 5, height: 1 });
  expect([...pixels].filter((_, i) => i % 4 === 0)).toEqual([10, 10, 30, 50, 50]);
  expect(pixels[11]).toBe(255);
});

test('leaves a picture alone that is covered as a whole', () => {
  const pixels = new Uint8ClampedArray([1, 2, 3, 4]);
  fillIn(pixels, new Uint8Array([1]), { width: 1, height: 1 });
  expect([...pixels]).toEqual([1, 2, 3, 4]);
});
