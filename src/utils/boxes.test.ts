import { expect, test } from 'vitest';
import { distanceTo, isInPicture } from './boxes';
import { lookFrom, perspective, product } from './matrix';
import { axesOf } from './orbitView';

const box = (x: number, y: number, z: number) => ({
  low: { x: x - 1, y: y - 1, z: z - 1 },
  high: { x: x + 1, y: y + 1, z: z + 1 },
});

test('measures to the nearest spot of a box', () => {
  expect(distanceTo(box(0, 0, 0), { x: 4, y: 5, z: 0 })).toBe(5);
  expect(distanceTo(box(0, 0, 0), { x: 0.5, y: 0, z: 0 })).toBe(0);
});

/** From the middle to the north. */
const matrix = product(
  perspective(40, 1, 0.1, 100),
  lookFrom({ x: 0, y: 0, z: 0 }, axesOf({ bearing: 0, tilt: 0 })),
);

test.each([
  ['before the eye', box(0, 0, -20), true],
  ['partly in the picture', box(8, 0, -20), true],
  ['around the eye', box(0, 0, 0), true],
  ['behind the eye', box(0, 0, 20), false],
  ['to the side', box(30, 0, -20), false],
  ['above', box(0, 30, -20), false],
])('knows a box that is %s', (_, one, isSeen) => {
  expect(isInPicture(one, matrix)).toBe(isSeen);
});
