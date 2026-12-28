import type { Box3, Matrix, Position3 } from '../types/space';

/** Metres from a spot to the nearest spot of a box: 0 inside of it. */
export function distanceTo({ low, high }: Box3, { x, y, z }: Position3): number {
  return Math.hypot(
    Math.max(low.x - x, 0, x - high.x),
    Math.max(low.y - y, 0, y - high.y),
    Math.max(low.z - z, 0, z - high.z),
  );
}

/** Whether a view can show some of a box. False only when all of it is beside, over, under or behind the picture. */
export function isInPicture({ low, high }: Box3, matrix: Matrix): boolean {
  // Asked for hundreds of boxes in each picture, so it makes no lists.
  for (let axis = 0; axis < 3; axis++) {
    for (let side = -1; side <= 1; side += 2) {
      const part = (column: number) =>
        (matrix[4 * column + 3] ?? 0) + side * (matrix[4 * column + axis] ?? 0);
      const x = part(0);
      const y = part(1);
      const z = part(2);
      // The corner that is furthest inside of this edge of the picture.
      const inside =
        x * (x > 0 ? high.x : low.x) +
        y * (y > 0 ? high.y : low.y) +
        z * (z > 0 ? high.z : low.z) +
        part(3);
      if (inside < 0) return false;
    }
  }
  return true;
}
