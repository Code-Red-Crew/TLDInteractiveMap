import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { describe, expect, test } from 'vitest';
import { colorParts, ShapeMesh, type Outline } from './shapeMesh';

const square: Outline = [
  { x: 0, z: 0 },
  { x: 2, z: 0 },
  { x: 2, z: 2 },
  { x: 0, z: 2 },
];

/** The position and the direction of each corner. */
const corners = (mesh: ShapeMesh) => {
  const data = [...mesh.data()];
  return Array.from({ length: data.length / CORNER_NUMBERS }, (_, i) => ({
    position: data.slice(CORNER_NUMBERS * i, CORNER_NUMBERS * i + 3),
    normal: data.slice(CORNER_NUMBERS * i + 3, CORNER_NUMBERS * i + 6),
  }));
};

test('reads a colour', () => {
  expect(colorParts('#ff0033')).toEqual([1, 0, 0.2]);
});

describe('ShapeMesh', () => {
  test('the walls of a box face away from its middle', () => {
    const mesh = new ShapeMesh();
    mesh.walls(square, 0, 1, '#000000');
    expect(corners(mesh)).toHaveLength(4 * 6);
    for (const { position, normal } of corners(mesh)) {
      const [x = 0, , z = 0] = position;
      const [across = 0, up = 0, down = 0] = normal;
      expect((x - 1) * across + (z - 1) * down).toBeGreaterThan(0);
      expect(up).toBeCloseTo(0);
    }
  });

  test('a lid faces up', () => {
    const mesh = new ShapeMesh();
    mesh.lid(square, [0, 1, 2, 0, 2, 3], 5, '#000000');
    for (const { position, normal } of corners(mesh)) {
      expect(position[1]).toBe(5);
      expect(normal[1]).toBeCloseTo(1);
    }
  });

  test('the sides of a cone face out and up', () => {
    const mesh = new ShapeMesh();
    mesh.cone({ radius: 1, sides: 6 }, 0, 2, '#000000');
    const sides = corners(mesh);
    expect(sides).toHaveLength(6 * 3);
    for (const { position, normal } of sides) {
      const [x = 0, , z = 0] = position;
      const [across = 0, up = 0, down = 0] = normal;
      expect(up).toBeGreaterThan(0);
      expect(x * across + z * down).toBeGreaterThanOrEqual(-1e-6);
    }
  });
});
