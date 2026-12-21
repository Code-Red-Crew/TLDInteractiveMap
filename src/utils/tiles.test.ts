import { expect, test } from 'vitest';
import { allTileSrcs, tileSrc } from './tiles';

const grid = { src: 'maps/lake/{column}_{row}.svg', count: 10 };

test('the top-left tile is row 0, though Leaflet numbers it -count', () => {
  expect(tileSrc(grid, { x: 0, y: -10 })).toBe('maps/lake/0_0.svg');
});

test('the bottom-right tile is the last column and row', () => {
  expect(tileSrc(grid, { x: 9, y: -1 })).toBe('maps/lake/9_9.svg');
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
