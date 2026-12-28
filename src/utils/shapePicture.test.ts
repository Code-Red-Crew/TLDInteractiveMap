import { expect, test } from 'vitest';
import { ShapeMesh } from './shapeMesh';
import { pictureOf } from './shapePicture';

test('fits a shape into its square, and draws what is in front last', () => {
  const mesh = new ShapeMesh();
  const box = (at: number) => [
    { x: at, z: at },
    { x: at + 1, z: at },
    { x: at + 1, z: at + 1 },
    { x: at, z: at + 1 },
  ];
  mesh.box(box(5), 0, 1, '#ff0000');
  mesh.box(box(0), 0, 1, '#0000ff');
  const sides = pictureOf(mesh.data(), 100);
  for (const { x, y } of sides.flatMap(({ corners }) => corners)) {
    expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
    expect(Math.max(x, y)).toBeLessThanOrEqual(100);
  }
  expect(sides[0]?.color).toMatch(/^rgb\(0 0 /);
  expect(sides.at(-1)?.color).toMatch(/ 0 0\)$/);
});

test('a shape without sides has an empty picture', () => {
  expect(pictureOf(new Float32Array(), 100)).toEqual([]);
});
