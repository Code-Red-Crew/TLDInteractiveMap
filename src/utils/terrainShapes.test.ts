import { expect, test } from 'vitest';
import type { Terrain } from '../data/terrainSchema';
import { readLand } from './land';
import { landShape, pairs, standingShapes, treePlaces } from './terrainShapes';

const empty: Terrain = {
  metresPerPixel: 1,
  columns: 3,
  rows: 3,
  heightStep: 1,
  heights: [10, 0, 0, 0, 0, 0, 0, 0, null],
  trees: [],
  poles: [],
  houses: [],
  blocks: [],
  vehicles: [],
  logs: [],
  slabs: [],
};
const land = readLand(empty, { width: 100, height: 100 });
const heightsOf = (data: Float32Array) => [...data].filter((_, index) => index % 9 === 1);

test('takes a list two at a time', () => {
  expect(pairs([1, 2, 3, 4])).toEqual([
    { x: 1, y: 2 },
    { x: 3, y: 4 },
  ]);
});

test('leaves out the squares of the land that miss a corner', () => {
  const { corners, triangles } = landShape(land);
  expect(corners).toHaveLength(9 * 6);
  // Three of the four squares, two triangles each.
  expect(triangles).toHaveLength(3 * 2 * 3);
  expect([...triangles]).not.toContain(8);
});

test('trees stand on the land, each always in the same size', () => {
  const [x, y, z, size] = treePlaces({ trees: [20, 30] }, land);
  expect([x, y, z]).toEqual([20, 10, 30]);
  expect(size).toBeGreaterThan(0.6);
  expect(size).toBeLessThan(1.4);
  expect(treePlaces({ trees: [20, 30] }, land)[3]).toBe(size);
});

const triangle = { points: [10, 10, 30, 10, 20, 30], triangles: [0, 1, 2] };

test.each([
  ['a house', { houses: [[30, 30, 12, 8, 20]] }],
  ['a block', { blocks: [triangle] }],
  ['a dock', { slabs: [triangle] }],
  ['a car', { vehicles: [[30, 30, 4, 2, 0]] }],
  ['a wagon', { vehicles: [[30, 30, 14, 3, 0]] }],
  ['a fallen tree', { logs: [[30, 30, 9, 1, 0]] }],
  ['a pile of logs', { logs: [[30, 30, 9, 6, 0]] }],
  ['a pole', { poles: [30, 30] }],
] satisfies [string, Partial<Terrain>][])('%s stands over the land', (_, things) => {
  const edge = standingShapes(empty, land).length;
  const shapes = standingShapes({ ...empty, ...things }, land);
  expect(shapes.length).toBeGreaterThan(edge);
  expect(Math.max(...heightsOf(shapes))).toBeGreaterThan(10);
  expect([...shapes].every(Number.isFinite)).toBe(true);
});
