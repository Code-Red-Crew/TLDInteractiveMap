import { expect, test } from 'vitest';
import type { Interior } from '../data/interiorSchema';
import { FloorKind } from '../enums/FloorKind';
import { regionFiles } from './regionFiles';

const interior = (id: string): Interior => ({
  id,
  pixelsPerMetre: 50,
  rooms: `interiors/${id}/rooms.json`,
  floors: [
    {
      id: 'ground',
      kind: FloorKind.Ground,
      plan: { src: 'interiors/shared.svg', width: 1, height: 1 },
      stairs: [],
      markers: [],
    },
  ],
});

test('lists the image, its heights, the tiles, the 3D land and each plan once', () => {
  const tiles = { src: 'maps/lake/{column}_{row}.svg?v=1', count: 1 };
  const heights = { src: 'maps/lake/heights.webp', plainMap: 'maps/lake/plain.webp' };
  const terrain = { src: 'maps/lake/terrain.json', surface: 'maps/lake/surface.webp' };
  const image = { src: 'maps/lake.webp', heights, width: 1, height: 1, tiles, terrain };
  expect(regionFiles(image, [interior('a'), interior('b')])).toEqual([
    'maps/lake.webp',
    'maps/lake/heights.webp',
    'maps/lake/plain.webp',
    'maps/lake/0_0.svg?v=1',
    'maps/lake/terrain.json',
    'maps/lake/surface.webp',
    'interiors/shared.svg',
    'interiors/a/rooms.json',
    'interiors/b/rooms.json',
  ]);
});

test('works for a map without tiles or buildings', () => {
  expect(regionFiles({ src: 'maps/lake.webp', width: 1, height: 1 }, [])).toEqual([
    'maps/lake.webp',
  ]);
});
