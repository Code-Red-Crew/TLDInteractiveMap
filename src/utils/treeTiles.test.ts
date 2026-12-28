import { expect, test } from 'vitest';
import { TREE_TILE } from '../constants/terrain';
import { ShapeMesh } from './shapeMesh';
import { roomOf, treeTiles } from './treeTiles';

const room = { low: -1, high: 10, reach: 3 };

test('measures the room of a shape around its foot', () => {
  const mesh = new ShapeMesh();
  mesh.triangle({ x: 3, y: -1, z: 4 }, { x: 0, y: 7, z: 0 }, { x: 1, y: 2, z: 0 }, '#ffffff');
  expect(roomOf(mesh.data())).toEqual({ low: -1, high: 7, reach: 5 });
});

test('keeps every tree, those near each other together', () => {
  const far = 3 * TREE_TILE;
  const [first, second, third] = [
    [1, 0, 1, 1, 0, 1],
    [far, 5, far, 2, 0, 0.5],
    [2, 0, 2, 1, 0, 1],
  ] as const;
  const { places, tiles } = treeTiles(new Float32Array([...first, ...second, ...third]), room);
  expect([...places]).toEqual([...first, ...third, ...second]);
  expect(tiles.map(({ start, count, highest }) => [start, count, highest])).toEqual([
    [0, 2, 10],
    [2, 1, 20],
  ]);
  expect(tiles[1]?.box).toEqual({
    low: { x: far - 3, y: 3, z: far - 3 },
    high: { x: far + 3, y: 25, z: far + 3 },
  });
});
