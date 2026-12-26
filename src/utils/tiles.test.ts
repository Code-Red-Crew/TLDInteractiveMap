import { expect, test } from 'vitest';
import { allTiles, allTileSrcs, tileBackground, tileDistance, tileSrc } from './tiles';

const grid = { src: 'maps/lake/{column}_{row}.svg', count: 10 };

test('the top-left tile is row 0, though Leaflet numbers it -count', () => {
  expect(tileSrc(grid, { x: 0, y: -10 })).toBe('maps/lake/0_0.svg');
});

test('the bottom-right tile is the last column and row', () => {
  expect(tileSrc(grid, { x: 9, y: -1 })).toBe('maps/lake/9_9.svg');
});

test('a tile has its own part of a picture of the whole map behind it', () => {
  const behind = (x: number, y: number) => tileBackground(grid, { x, y }).backgroundPosition;
  expect(tileBackground(grid, { x: 0, y: -10 }).backgroundSize).toBe('1000% 1000%');
  expect(behind(0, -10)).toBe('0% 0%');
  expect(behind(9, -1)).toBe('100% 100%');
  // With one tile the picture fits it exactly, wherever it is placed.
  expect(tileBackground({ ...grid, count: 1 }, { x: 0, y: -1 }).backgroundPosition).toBe('0% 0%');
});

test('lists every tile once', () => {
  const srcs = allTileSrcs({ ...grid, count: 2 });
  expect(srcs).toEqual([
    'maps/lake/0_0.svg',
    'maps/lake/1_0.svg',
    'maps/lake/0_1.svg',
    'maps/lake/1_1.svg',
  ]);
});

test('knows which tile is closest to a spot, also on a map that is not square', () => {
  const image = { width: 400, height: 100 };
  const small = { ...grid, count: 2 };
  const closest = (x: number, y: number) =>
    allTiles(small).toSorted(
      (a, b) => tileDistance(a, { x, y }, small, image) - tileDistance(b, { x, y }, small, image),
    )[0]?.src;
  expect(closest(390, 10)).toBe('maps/lake/1_0.svg');
  expect(closest(20, 95)).toBe('maps/lake/0_1.svg');
});
