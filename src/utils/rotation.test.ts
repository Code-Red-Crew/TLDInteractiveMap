import { expect, test } from 'vitest';
import { isNorthUp, northUp, pointInTurnedBox, rotatePoint } from './rotation';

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
