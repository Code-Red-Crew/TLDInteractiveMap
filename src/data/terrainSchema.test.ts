import { SurvivalMode } from '../enums/SurvivalMode';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { MAX_IMAGE_FILE_BYTES } from '../constants/map';
import { LAND_ROUNDING } from '../constants/terrain';
import { onLand, readLand } from '../utils/land';
import { allRegions } from './allFiles';
import { terrainSchema } from './terrainSchema';

const withTerrain = allRegions.flatMap(({ name, image, markers }) =>
  image.terrain ? [{ name, image, markers, files: image.terrain }] : [],
);

test.each(withTerrain)('$name: the files of the 3D map fit', ({ image, files }) => {
  expect(existsSync(`public/${files.surface}`)).toBe(true);
  expect(statSync(`public/${files.surface}`).size).toBeLessThanOrEqual(MAX_IMAGE_FILE_BYTES);
  const terrain = terrainSchema.parse(JSON.parse(readFileSync(`public/${files.src}`, 'utf8')));
  for (const [x = 0, y = 0] of [
    ...[...terrain.houses, ...terrain.vehicles].map(({ box }) => box),
    ...terrain.logs,
  ]) {
    expect(x).toBeLessThanOrEqual(image.width);
    expect(y).toBeLessThanOrEqual(image.height);
  }
});

test.each(withTerrain)('$name: no marker lies under the land', ({ image, markers, files }) => {
  const terrain = terrainSchema.parse(JSON.parse(readFileSync(`public/${files.src}`, 'utf8')));
  const land = readLand(terrain, image);
  const buried = markers.filter(({ id, x, y }) => {
    const height = terrain.markerHeights?.[id];
    return height !== undefined && height < onLand(land, { x, y }).y - LAND_ROUNDING;
  });
  expect(buried.map(({ id }) => id)).toEqual([]);
});

const terrain = {
  metresPerPixel: 1,
  columns: 2,
  rows: 2,
  heightStep: 1,
  heights: [0, 0, null, 0],
  trees: [1, 2],
  poles: [],
  houses: [],
  caves: [],
  blocks: [{ points: [0, 0, 1, 0, 1, 1], triangles: [0, 1, 2] }],
  vehicles: [],
  wrecks: [],
  logs: [],
  tunnels: [],
  rails: [],
  walls: [],
  slabs: [],
};

test('accepts a small map', () => {
  expect(terrainSchema.safeParse(terrain).success).toBe(true);
});

test.each([
  ['a grid that misses a height', { heights: [0, 0, 0] }],
  ['half a spot', { trees: [1] }],
  [
    'a triangle of points that are not there',
    { blocks: [{ points: [0, 0], triangles: [0, 1, 2] }] },
  ],
  [
    'a building that has burnt down in every version',
    {
      burnable: [
        {
          marker: 'cabin',
          burntIn: 2,
          of: 2,
          startsBurnt: true,
          standing: { houses: [], things: [] },
          burnt: { houses: [], things: [] },
        },
      ],
    },
  ],
  [
    'a building that never burns down',
    {
      burnable: [
        {
          marker: 'cabin',
          burntIn: 0,
          of: 1,
          startsBurnt: false,
          standing: { houses: [], things: [] },
          burnt: { houses: [], things: [] },
        },
      ],
    },
  ],
  ['a thing whose shape is not there', { things: [{ of: 0, places: [] }] }],
  [
    'half a place of a thing',
    { models: [{ spots: [], sides: [] }], things: [{ of: 0, places: [1, 2, 3] }] },
  ],
])('rejects %s', (_, change) => {
  expect(terrainSchema.safeParse({ ...terrain, ...change }).success).toBe(false);
});

test('accepts a building that only the difficulty burns down', () => {
  const state = { houses: [], things: [] };
  const burnable = [
    {
      marker: 'cabin',
      burntIn: 0,
      of: 1,
      burntAt: [SurvivalMode.Misery],
      startsBurnt: false,
      standing: state,
      burnt: state,
    },
  ];
  expect(terrainSchema.safeParse({ ...terrain, burnable }).success).toBe(true);
});
