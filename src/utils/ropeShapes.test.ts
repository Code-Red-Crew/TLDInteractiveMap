import { expect, test } from 'vitest';
import { addRope, climbEnds } from './ropeShapes';
import { ShapeMesh } from './shapeMesh';

const rope = { marker: 'climb', points: [0, 5000, 0, 300, 5000, 0, 300, 0, 0], hasRope: true };

test('knows where the ends of a climb are', () => {
  expect(climbEnds([rope]).get('climb')).toEqual({
    top: { x: 0, y: 50, z: 0 },
    bottom: { x: 3, y: 0, z: 0 },
  });
});

test('a rope that the player has to bring is drawn in dashes', () => {
  const [whole, dashed] = [true, false].map((hasRope) => {
    const mesh = new ShapeMesh();
    addRope(mesh, { ...rope, hasRope });
    return mesh.data();
  });
  expect(whole?.length).toBeGreaterThan(0);
  expect(dashed?.length).toBeGreaterThan(5 * (whole?.length ?? 0));
});
