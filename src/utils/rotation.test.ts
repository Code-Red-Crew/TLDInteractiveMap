import { describe, expect, test } from 'vitest';
import {
  acrossTurned,
  isNorthUp,
  northUp,
  pointInTurnedBox,
  rotatePoint,
  turnedSize,
  turnTowards,
  wholeImageZoom,
} from './rotation';

const closeTo = ({ x, y }: { x: number; y: number }) => ({
  x: expect.closeTo(x, 9),
  y: expect.closeTo(y, 9),
});

test('turns a point clockwise on screen', () => {
  expect(rotatePoint({ x: 1, y: 0 }, 90)).toEqual(closeTo({ x: 0, y: 1 }));
  expect(rotatePoint({ x: 0, y: 1 }, 90)).toEqual(closeTo({ x: -1, y: 0 }));
  expect(rotatePoint({ x: 3, y: 4 }, -180)).toEqual(closeTo({ x: -3, y: -4 }));
});

test('leaves a point alone without a turn', () => {
  expect(rotatePoint({ x: 3, y: 4 }, 0)).toEqual({ x: 3, y: 4 });
});

test('finds a screen point in an unturned box', () => {
  const box = { width: 200, height: 100 };
  expect(pointInTurnedBox({ x: 60, y: 70 }, { x: 150, y: 100 }, box, 0)).toEqual({ x: 10, y: 20 });
});

test('finds a screen point in a box turned around its centre', () => {
  const box = { width: 200, height: 100 };
  // Right of the centre on screen is above the centre in a box turned a quarter clockwise.
  expect(pointInTurnedBox({ x: 160, y: 100 }, { x: 150, y: 100 }, box, 90)).toEqual(
    closeTo({ x: 100, y: 40 }),
  );
});

test('turns back to north the short way', () => {
  expect(northUp(45)).toBe(0);
  expect(northUp(-150)).toBe(-0);
  expect(northUp(330)).toBe(360);
  expect(northUp(-195)).toBe(-360);
});

test('knows when north is up', () => {
  expect(isNorthUp(0)).toBe(true);
  expect(isNorthUp(-720)).toBe(true);
  expect(isNorthUp(15)).toBe(false);
});

describe('acrossTurned', () => {
  const plan = { width: 400, height: 200 };

  test.each([
    [0, 0],
    [90, 1],
    [180, 1],
    [270, 0],
    [45, 0.5 + (-200 + 100) / (200 + 100) / 2],
  ])('finds the top-left corner of a plan turned by %i degrees', (degrees, across) => {
    expect(acrossTurned({ x: 0, y: 0 }, plan, degrees)).toBeCloseTo(across);
  });

  test('the middle stays in the middle', () => {
    expect(acrossTurned({ x: 200, y: 100 }, plan, 135)).toBeCloseTo(0.5);
  });
});

test('a turned box takes up the room of its corners', () => {
  const quarter = turnedSize({ width: 400, height: 200 }, 90);
  expect(quarter.width).toBeCloseTo(200);
  expect(quarter.height).toBeCloseTo(400);
  expect(turnedSize({ width: 100, height: 100 }, 45).width).toBeCloseTo(Math.SQRT2 * 100);
});

test('finds the zoom that shows a whole image, also when it is turned', () => {
  const frame = { width: 400, height: 400 };
  expect(wholeImageZoom({ width: 800, height: 400 }, frame, 0)).toBe(-1);
  expect(wholeImageZoom({ width: 400, height: 400 }, frame, 45)).toBe(-0.5);
  // Never past the limits of the map.
  expect(wholeImageZoom({ width: 1, height: 1 }, frame, 0)).toBe(3);
});

test.each([
  ['up', { x: 0, y: -5 }, 0],
  ['right', { x: 5, y: 0 }, 90],
  ['down', { x: 0, y: 5 }, 180],
  ['left', { x: -5, y: 0 }, -90],
])('an arrow turns to point %s', (_, target, degrees) => {
  expect(turnTowards(target)).toBeCloseTo(degrees);
});
