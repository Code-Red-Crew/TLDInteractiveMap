import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { describe, expect, test } from 'vitest';
import { ROOM_SIZES } from '../constants/rooms';
import type { Room } from '../data/roomsSchema';
import { FloorShape } from '../enums/FloorShape';
import { FurnitureKind } from '../enums/FurnitureKind';
import { flatLand } from './land';
import { roomShapes } from './roomShapes';

const land = flatLand({ width: 500, height: 400 }, 50);
const empty: Room = {
  shape: FloorShape.Rooms,
  id: 'ground',
  boards: [[0, 0, 500, 400]],
  low: [],
  high: [],
  posts: [],
  furniture: [],
  stairs: [],
};

/** Every corner of what is drawn. */
const corners = (room: Partial<Room>) => {
  const data = roomShapes({ ...empty, ...room }, land);
  return Array.from({ length: data.length / CORNER_NUMBERS }, (_, i) => ({
    x: data[CORNER_NUMBERS * i] ?? NaN,
    y: data[CORNER_NUMBERS * i + 1] ?? NaN,
    z: data[CORNER_NUMBERS * i + 2] ?? NaN,
  }));
};
const highest = (room: Partial<Room>) => Math.max(...corners(room).map(({ y }) => y));

describe('walls', () => {
  test('are open over the sill where only the lower line is', () => {
    expect(highest({ low: [[0, 0, 100, 0, 8]] })).toBeCloseTo(ROOM_SIZES.sill);
    expect(highest({ low: [[0, 0, 100, 0, 8]], high: [[0, 0, 100, 0, 8]] })).toBeCloseTo(
      ROOM_SIZES.wall,
    );
  });

  test('stand along their line and are as thick as it says, in metres', () => {
    const found = corners({ low: [[50, 100, 150, 100, 20]] });
    const [xs, zs] = [found.map(({ x }) => x), found.map(({ z }) => z)];
    expect(Math.min(...xs)).toBeCloseTo(1);
    expect(Math.max(...xs)).toBeCloseTo(3);
    expect(Math.min(...zs)).toBeCloseTo(1.8);
    expect(Math.max(...zs)).toBeCloseTo(2.2);
  });
});

test('a wall under a sloping roof leans from its lower line through the higher one', () => {
  const found = corners({ low: [[0, 0, 500, 0, 6]], high: [[0, 40, 500, 40, 6]] });
  const headZs = found.filter(({ y }) => y > ROOM_SIZES.wall - 0.01).map(({ z }) => z);
  expect(Math.min(...headZs)).toBeGreaterThan(0.8);
  // Nothing stands in the air: the wall goes on from the top of the low one.
  expect(found.some(({ y }) => Math.abs(y - ROOM_SIZES.sill) < 0.01)).toBe(false);
});

test('a post of a railing is lower than one of a wall', () => {
  expect(highest({ posts: [[100, 100, 4, 0]] })).toBeLessThan(
    highest({ posts: [[100, 100, 4, 1]] }),
  );
});

describe('stairs', () => {
  test('go up as far as the walls are cut off, or down', () => {
    const up = corners({ stairs: [{ from: [50, 50], to: [50, 250], rise: 3 }] });
    expect(Math.max(...up.map(({ y }) => y))).toBeLessThanOrEqual(ROOM_SIZES.stairs);
    const down = corners({ stairs: [{ from: [50, 50], to: [50, 250], rise: -3 }] });
    expect(Math.min(...down.map(({ y }) => y))).toBeLessThan(-2.9);
    expect(Math.max(...down.map(({ y }) => y))).toBeLessThan(0);
  });

  test('turn in the corner that is farther from the middle', () => {
    const steps = corners({ stairs: [{ from: [300, 50], to: [450, 200], rise: -3 }] });
    // The corner at 9 m, 1 m has steps, the one at 6 m, 4 m has none.
    const near = (x: number, z: number) =>
      steps.some((corner) => Math.hypot(corner.x - x, corner.z - z) < 0.8);
    expect(near(9, 1)).toBe(true);
    expect(near(6, 4)).toBe(false);
  });
});

test.each(Object.values(FurnitureKind))('a %s stands on the floor, in its place', (kind) => {
  const drawn = corners({
    furniture: [{ kind, box: [250, 200, 60, 40, 30], bottom: 0, top: 1.2 }],
  });
  expect(drawn.length).toBeGreaterThan(0);
  for (const { x, y, z } of drawn) {
    expect(Math.hypot(x - 5, z - 4)).toBeLessThan(1.2);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(ROOM_SIZES.highest);
  }
});
