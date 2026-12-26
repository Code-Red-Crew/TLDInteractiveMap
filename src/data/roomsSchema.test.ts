import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { flatLand } from '../utils/land';
import { roomShapes } from '../utils/roomShapes';
import { allInteriors } from './allFiles';
import { roomsSchema } from './roomsSchema';

const withRooms = allInteriors.flatMap((interior) =>
  interior.rooms === undefined ? [] : [{ ...interior, rooms: interior.rooms }],
);

test('there are buildings with rooms in 3D', () => {
  expect(withRooms.length).toBeGreaterThan(0);
});

test.each(withRooms)('$id: every floor has its rooms, and they can be drawn', (interior) => {
  const { floors } = roomsSchema.parse(
    JSON.parse(readFileSync(`public/${interior.rooms}`, 'utf8')),
  );
  expect(floors.map(({ id }) => id)).toEqual(interior.floors.map(({ id }) => id));
  floors.forEach((room, index) => {
    const plan = interior.floors[index]?.plan ?? { width: 0, height: 0 };
    const shapes = roomShapes(room, flatLand(plan, interior.pixelsPerMetre));
    expect(shapes.length).toBeGreaterThan(0);
    expect(shapes.every(Number.isFinite)).toBe(true);
  });
});
