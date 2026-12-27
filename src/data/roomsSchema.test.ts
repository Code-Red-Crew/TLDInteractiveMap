import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { floorShapes } from '../utils/floorModel';
import { allInteriors } from './allFiles';
import { roomsSchema } from './roomsSchema';

const withRooms = allInteriors.flatMap((interior) =>
  interior.rooms === undefined ? [] : [{ ...interior, rooms: interior.rooms }],
);

test('there are buildings with rooms in 3D', () => {
  expect(withRooms.length).toBeGreaterThan(0);
});

test.each(withRooms)('$id: every floor has its rooms, and they can be drawn', (interior) => {
  const { floors, models } = roomsSchema.parse(
    JSON.parse(readFileSync(`public/${interior.rooms}`, 'utf8')),
  );
  expect(floors.map(({ id }) => id)).toEqual(interior.floors.map(({ id }) => id));
  floors.forEach((room, index) => {
    const plan = interior.floors[index]?.plan ?? { width: 0, height: 0 };
    const shapes = floorShapes(room, plan, interior.pixelsPerMetre, models).shapes();
    expect(shapes.length).toBeGreaterThan(0);
    expect(shapes.every(Number.isFinite)).toBe(true);
  });
});

test('a thing without a model is refused', () => {
  const things = [{ of: 1, places: [0, 0, 0, 0, 0, 0, 100, 100, 100] }];
  const file = {
    floors: [{ shape: 'real', id: 'ground', things }],
    models: [{ spots: [], sides: [] }],
  };
  expect(roomsSchema.safeParse(file).success).toBe(false);
});

test('things of a wagon and what lies in it stand at the height of its floor', () => {
  const floor = roomsSchema.parse({
    floors: [{ shape: 'real', id: 'ground', ground: 1.3, things: [] }],
  }).floors[0];
  if (!floor) throw new Error('The floor is missing');
  const { land } = floorShapes(floor, { width: 100, height: 100 }, 50);
  expect(land.lowest).toBeCloseTo(1.3);
});

test.each(withRooms)('$id: heights belong to markers of the same floor', (interior) => {
  const { floors } = roomsSchema.parse(
    JSON.parse(readFileSync(`public/${interior.rooms}`, 'utf8')),
  );
  floors.forEach((floor, index) => {
    const ids = interior.floors[index]?.markers.map(({ id }) => id);
    const heights = 'markerHeights' in floor ? floor.markerHeights : undefined;
    expect(ids).toEqual(expect.arrayContaining(Object.keys(heights ?? {})));
  });
});
