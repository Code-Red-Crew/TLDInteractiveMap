import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { describe, expect, test } from 'vitest';
import { CAVE_SIZES } from '../constants/rooms';
import { CAVE_SCALE } from '../constants/terrain';
import { FloorShape } from '../enums/FloorShape';
import type { Cave } from '../data/roomsSchema';
import { caveShapes } from './caveShapes';
import { readLand } from './land';

/** A square cave of 20 by 20 m whose ground rises to the east, with rock all around. The ground is on the left. */
const cave: Cave = {
  shape: FloorShape.Cave,
  id: 'ground',
  columns: 3,
  rows: 2,
  heightStep: 1,
  heights: [0, 1, 1, 0, 1, 1],
  rims: [
    [
      [100, 100],
      [100, 300],
      [300, 300],
      [300, 100],
    ],
  ],
  ways: [],
};
const land = readLand({ ...cave, metresPerPixel: 0.1 }, { width: 400, height: 400 }, CAVE_SCALE);

const corners = (change: Partial<Cave> = {}) => {
  const data = caveShapes({ ...cave, ...change }, land);
  return Array.from({ length: data.length / CORNER_NUMBERS }, (_, i) => {
    const [x = 0, y = 0, z = 0, across = 0, up = 0, down = 0] = data.slice(
      CORNER_NUMBERS * i,
      CORNER_NUMBERS * i + 6,
    );
    return { x, y, z, across, up, down };
  });
};

describe('caveShapes', () => {
  test('leaves the ground free, and puts the rock around it', () => {
    for (const { x, z } of corners()) {
      expect(Math.max(Math.abs(x - 20), Math.abs(z - 20))).toBeGreaterThan(9.5);
    }
  });

  test('has a top that is lit from above', () => {
    const tops = corners().filter(({ up }) => Math.abs(up) > 0.8);
    expect(tops.length).toBeGreaterThan(0);
    for (const { up } of tops) expect(up).toBeGreaterThan(0);
  });

  test('is higher where the ground is higher', () => {
    const highest = (isEast: boolean) =>
      Math.max(
        ...corners().flatMap(({ x, y }) => (x > 29 === isEast && (isEast || x < 11) ? [y] : [])),
      );
    expect(highest(true)).toBeGreaterThan(highest(false));
  });

  test('is open at a way out', () => {
    const highestNear = (change: Partial<Cave>) =>
      Math.max(
        ...corners(change).flatMap(({ x, y, z }) => (Math.hypot(x - 10, z - 20) < 1 ? [y] : [])),
      );
    const closed = highestNear({});
    const open = highestNear({ ways: [[100, 200]] });
    expect(closed - open).toBeGreaterThan(CAVE_SIZES.wall - CAVE_SIZES.uneven - CAVE_SIZES.open);
  });
});
