import { expect, test } from 'vitest';
import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { forestOf } from './forest';
import { flatLand } from './land';

const land = flatLand({ width: 100, height: 100 }, 1);
const heightsOf = (data: Float32Array) =>
  [...data].filter((_, index) => index % CORNER_NUMBERS === 1);

test('trees with only a spot stand on the land, each always in the same size', () => {
  const [kind] = forestOf({ trees: [20, 30] }, land);
  const [x, y, z, size] = kind?.places ?? [];
  expect([x, y, z]).toEqual([20, 0, 30]);
  expect(size).toBeGreaterThan(0.6);
  expect(size).toBeLessThan(1.4);
  expect(forestOf({ trees: [20, 30] }, land)[0]?.places[3]).toBe(size);
});

test('a far tree is as high as a near one, with far fewer sides', () => {
  const [kind] = forestOf({ trees: [20, 30] }, land);
  const [near, far] = [kind?.near(), kind?.far()].map((shape) => shape ?? new Float32Array());
  expect(far?.length).toBeLessThan((near?.length ?? 0) / 2);
  expect(Math.max(...heightsOf(far ?? new Float32Array()))).toBe(
    Math.max(...heightsOf(near ?? new Float32Array())),
  );
});

test('a kind of the region has its shapes, places, sizes and turns', () => {
  const model = (height: number) => ({
    spots: [0, 0, 0, 100, 0, 0, 0, height, 0],
    sides: [{ color: 0, corners: [0, 1, 2] }],
  });
  const places = [200, 150, 300, 500, 90, 1800];
  const forest = [{ near: 1, far: 0, places }];
  const kinds = forestOf({ trees: [], forest, models: [model(100), model(200)] }, land);
  expect(kinds).toHaveLength(1);
  const [x, y, z, size, turn, wide] = kinds[0]?.places ?? [];
  expect([x, y, z, size]).toEqual([20, 15, 30, 0.5]);
  expect(turn).toBeCloseTo(Math.PI);
  expect(wide).toBeCloseTo(0.9);
  expect(heightsOf(kinds[0]?.near() ?? new Float32Array())).toEqual([0, 0, 2]);
  expect(heightsOf(kinds[0]?.far() ?? new Float32Array())).toEqual([0, 0, 1]);
});
