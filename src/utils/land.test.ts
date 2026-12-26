import { describe, expect, test } from 'vitest';
import { heightAt, hitLand, isInSight, onLand, readLand } from './land';

/** Flat at 10 m, with a ridge of 60 m from north to south in the middle, and no land in the south-east corner. */
const land = readLand(
  {
    metresPerPixel: 2,
    columns: 5,
    rows: 3,
    heightStep: 0.5,
    heights: [20, 0, 100, -100, 0, 0, 0, 100, -100, 0, 0, 0, 100, -100, null],
  },
  { width: 100, height: 50 },
);

test('reads heights from their differences', () => {
  expect([...land.heights.slice(0, 10)]).toEqual([10, 10, 60, 10, 10, 10, 10, 60, 10, 10]);
  expect(land.heights[14]).toBeNaN();
  expect(land).toMatchObject({ width: 200, depth: 100, lowest: 10, highest: 60 });
});

test('counts the height after a gap from nothing', () => {
  const gap = readLand(
    { metresPerPixel: 1, columns: 3, rows: 1, heightStep: 1, heights: [5, null, 7] },
    { width: 2, height: 1 },
  );
  expect([...gap.heights]).toEqual([5, NaN, 7]);
});

describe('heightAt', () => {
  test('lies between the points of the grid', () => {
    expect(heightAt(land, 75, 50)).toBeCloseTo(35);
    expect(heightAt(land, 100, 25)).toBeCloseTo(60);
  });

  test('goes on past the edges, and is nothing without land', () => {
    expect(heightAt(land, -50, -50)).toBe(10);
    expect(heightAt(land, 190, 95)).toBeNaN();
  });
});

test('puts a spot of the map on the land', () => {
  expect(onLand(land, { x: 50, y: 25 })).toEqual({ x: 100, y: 60, z: 50 });
});

test('finds where a line meets the land', () => {
  const down = hitLand(land, { x: 20, y: 100, z: 20 }, { x: 0, y: -1, z: 0 }, 500);
  expect(down?.y).toBeCloseTo(10, 0);
  expect(hitLand(land, { x: 20, y: 100, z: 20 }, { x: 0, y: 1, z: 0 }, 500)).toBeUndefined();
});

test('a ridge hides what lies behind it, but not from above', () => {
  const behind = { x: 190, y: 12, z: 20 };
  expect(isInSight(land, { x: 10, y: 20, z: 20 }, behind)).toBe(false);
  expect(isInSight(land, { x: 10, y: 300, z: 20 }, behind)).toBe(true);
  expect(isInSight(land, { x: 10, y: 20, z: 20 }, { x: 45, y: 12, z: 20 })).toBe(true);
});
