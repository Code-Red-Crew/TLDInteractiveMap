import { expect, test } from 'vitest';
import { Axis } from '../enums/Axis';
import { alongAxis, metresAlong } from './axes';
import { normalized } from './matrix';

const spot = { x: 10, y: 5, z: 20 };
const eye = { x: 0, y: 30, z: 60 };
/** From the eye through a point. */
const rayTo = ({ x, y, z }: typeof spot) => ({
  from: eye,
  direction: normalized({ x: x - eye.x, y: y - eye.y, z: z - eye.z }),
});

test('X goes to the east, Y to the south and Z up', () => {
  expect(alongAxis(spot, Axis.X, 2)).toEqual({ ...spot, x: 12 });
  expect(alongAxis(spot, Axis.Y, 2)).toEqual({ ...spot, z: 22 });
  expect(alongAxis(spot, Axis.Z, 2)).toEqual({ ...spot, y: 7 });
});

test.each(Object.values(Axis))('finds the point of the %s axis under the pointer', (axis) => {
  for (const metres of [-4, 0, 7]) {
    expect(metresAlong(rayTo(alongAxis(spot, axis, metres)), spot, axis)).toBeCloseTo(metres);
  }
});

test('a view along the axis says nothing', () => {
  const down = { from: { ...spot, y: 90 }, direction: { x: 0, y: -1, z: 0 } };
  expect(metresAlong(down, spot, Axis.Z)).toBeUndefined();
  expect(metresAlong(down, spot, Axis.X)).toBeCloseTo(0);
});
