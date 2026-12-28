import { expect, test } from 'vitest';
import { WallKind } from '../enums/WallKind';
import { colorParts, type Paint } from './shapeMesh';
import { firstHit, shapeList } from './shapeList';
import { wallCode } from './wallCode';

const square = (x: number, size = 1) => [
  { x, z: 0 },
  { x: x + size, z: 0 },
  { x: x + size, z: size },
  { x, z: size },
];
const paint = (wall = 0): Paint => ({
  color: colorParts('#ffffff'),
  pattern: 0,
  strength: 0,
  wall,
});

const list = shapeList(
  [
    { id: 'low', x: 0, top: 1, wall: 0 },
    { id: 'wall', x: 5, top: 3, wall: wallCode({ turn: 0, kind: WallKind.Outer }) },
    { id: 'empty', x: 9, top: 0, wall: 0 },
  ],
  (mesh, { x, top, wall }) => {
    if (top > 0) mesh.box(square(x), 0, top, paint(wall));
  },
);
const all = { isLeftOut: () => false, areWallsLow: false };
const down = (x: number, z = 0.4) => ({ from: { x, y: 10, z }, direction: { x: 0, y: -1, z: 0 } });

test('keeps the room of each thing and leaves out what has no shape', () => {
  expect([...list.ranges.keys()]).toEqual(['low', 'wall']);
  expect(list.ranges.get('wall')?.box).toEqual({
    low: { x: 5, y: 0, z: 0 },
    high: { x: 6, y: 3, z: 1 },
  });
});

test('finds the thing under a point, and how far away it is', () => {
  expect(firstHit(list, down(0.3), all)).toEqual({ id: 'low', distance: expect.closeTo(9) });
  expect(firstHit(list, down(3), all)).toBeUndefined();
  expect(firstHit(list, down(0.3), { ...all, isLeftOut: (id) => id === 'low' })).toBeUndefined();
});

test('the nearer of two things is hit', () => {
  const level = { from: { x: -5, y: 0.5, z: 0.4 }, direction: { x: 1, y: 0, z: 0 } };
  expect(firstHit(list, level, all)?.id).toBe('low');
  expect(firstHit(list, { ...level, from: { ...level.from, y: 2 } }, all)?.id).toBe('wall');
});

test('the part of a wall that is cut off cannot be hit', () => {
  const level = { from: { x: -5, y: 2, z: 0.4 }, direction: { x: 1, y: 0, z: 0 } };
  expect(firstHit(list, level, { ...all, areWallsLow: true })).toBeUndefined();
});
