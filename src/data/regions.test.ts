import { existsSync, statSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { MAX_IMAGE_FILE_BYTES } from '../constants/map';
import { allTileSrcs } from '../utils/tiles';
import { allRegions as regions } from './allFiles';
import { regionSchema } from './schema';

test('there is at least one region and ids are unique', () => {
  expect(regions.length).toBeGreaterThan(0);
  expect(new Set(regions.map((r) => r.id)).size).toBe(regions.length);
});

test.each(regions)('$name: map image exists', ({ image }) => {
  expect(existsSync(`public/${image.src}`)).toBe(true);
});

test.each(regions)('$name: map image is small enough to load on a phone', ({ image }) => {
  expect(statSync(`public/${image.src}`).size).toBeLessThanOrEqual(MAX_IMAGE_FILE_BYTES);
});

test.each(regions)('$name: the heights and the map without them exist', ({ image }) => {
  for (const src of [image.heights?.src, image.heights?.plainMap]) {
    expect(existsSync(`public/${src}`), src).toBe(true);
  }
});

test.each(regions.filter(({ image }) => image.tiles))(
  '$name: every tile exists and is small enough',
  ({ image }) => {
    for (const src of allTileSrcs(image.tiles ?? { src: '', count: 0 })) {
      expect(existsSync(`public/${src}`), src).toBe(true);
      expect(statSync(`public/${src}`).size).toBeLessThanOrEqual(MAX_IMAGE_FILE_BYTES);
    }
  },
);

describe('regionSchema', () => {
  const marker = { id: 'cabin', type: 'cave', name: 'Cabin', x: 10, y: 10 };
  const region = {
    id: 'test',
    name: 'Test',
    image: { src: 'maps/test.webp', width: 100, height: 100 },
  };

  test('accepts a valid region', () => {
    const markers = [marker, { ...marker, id: 'safe', modes: ['pilgrim', 'stalker'] }];
    expect(regionSchema.safeParse({ ...region, markers }).success).toBe(true);
  });

  test.each([
    ['duplicate ids', [marker, marker]],
    ['markers outside the image', [{ ...marker, x: 101 }]],
    ['unknown types', [{ ...marker, type: 'nope' }]],
    ['unknown modes', [{ ...marker, modes: ['nope'] }]],
    ['an empty list of modes', [{ ...marker, modes: [] }]],
    ['repeated modes', [{ ...marker, modes: ['pilgrim', 'pilgrim'] }]],
  ])('rejects %s', (_, markers) => {
    expect(regionSchema.safeParse({ ...region, markers }).success).toBe(false);
  });

  test('rejects a place name outside the image', () => {
    const places = [{ name: 'Far away', x: 101, y: 10 }];
    expect(regionSchema.safeParse({ ...region, places, markers: [] }).success).toBe(false);
  });

  const withTiles = (tiles: object) => ({
    ...region,
    image: { ...region.image, tiles },
    markers: [],
  });

  test('accepts tiles that divide the image', () => {
    expect(
      regionSchema.safeParse(withTiles({ src: 'maps/test/{column}_{row}.svg', count: 4 })).success,
    ).toBe(true);
  });

  test.each([
    ['tiles that do not divide the image', { src: 'maps/test/{column}_{row}.svg', count: 3 }],
    ['a tile path without {row}', { src: 'maps/test/{column}.svg', count: 4 }],
    ['a tile path outside maps/', { src: 'test/{column}_{row}.svg', count: 4 }],
  ])('rejects %s', (_, tiles) => {
    expect(regionSchema.safeParse(withTiles(tiles)).success).toBe(false);
  });
});
