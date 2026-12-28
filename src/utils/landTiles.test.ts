import { expect, test } from 'vitest';
import { TILE_CELLS } from '../constants/terrain';
import type { Land } from '../types/space';
import { readLand } from './land';
import { landTiles } from './landTiles';

function landOf(side: number, heightAt: (column: number, row: number) => number | null): Land {
  const heights = Array.from({ length: side * side }, (_, i) =>
    heightAt(i % side, Math.floor(i / side)),
  );
  // As in the files: each is the difference to the one before it.
  const differences = heights.map((height, i) => {
    if (height === null) return null;
    return height - ((i % side ? heights[i - 1] : heights[i - side]) ?? 0);
  });
  const size = { width: side - 1, height: side - 1 };
  const grid = { columns: side, rows: side, heightStep: 1, metresPerPixel: 1 };
  return readLand({ ...grid, heights: differences }, size);
}

test('level land loses nothing when points are left out', () => {
  const { tiles } = landTiles(landOf(TILE_CELLS + 1, () => 5));
  expect(tiles).toHaveLength(1);
  const levels = tiles[0]?.levels ?? [];
  expect(levels.map(({ error }) => error)).toEqual(levels.map(() => 0));
  // Two triangles for each square, and no skirt at the edge of the map.
  expect(levels[0]?.count).toBe(6 * TILE_CELLS ** 2);
  expect(levels[1]?.count).toBe(6 * (TILE_CELLS / 2) ** 2);
});

test('says how far a coarse level is from the land', () => {
  const { tiles } = landTiles(landOf(TILE_CELLS + 1, (column) => (column === 1 ? 10 : 0)));
  expect(tiles[0]?.levels.slice(0, 2).map(({ error }) => error)).toEqual([0, 10]);
  expect(tiles[0]?.box.high.y).toBe(10);
});

test('covers all of the land, with skirts between its tiles', () => {
  const side = TILE_CELLS + 11;
  const { tiles, points } = landTiles(landOf(side, () => 0));
  expect(tiles).toHaveLength(4);
  const squares = 6 * (side - 1) ** 2;
  const finest = tiles.reduce((sum, { levels }) => sum + (levels[0]?.count ?? 0), 0);
  // Two edges inside the map, each with a skirt from both sides.
  expect(finest).toBe(squares + 6 * 4 * (side - 1));
  expect(points.length / 6).toBeGreaterThan(side ** 2);
});

test('leaves out the squares that miss a corner, and no other points there', () => {
  const { tiles, triangles } = landTiles(
    landOf(3, (column, row) => (column + row === 4 ? null : 0)),
  );
  expect(tiles[0]?.levels).toHaveLength(1);
  expect(triangles).toHaveLength(3 * 6);
  expect([...triangles]).not.toContain(8);
});
