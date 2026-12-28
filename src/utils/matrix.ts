import type { Matrix, Position3 } from '../types/space';

const minus = (a: Position3, b: Position3): Position3 => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

export const dot = (a: Position3, b: Position3) => a.x * b.x + a.y * b.y + a.z * b.z;

export const cross = (a: Position3, b: Position3): Position3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export function normalized({ x, y, z }: Position3): Position3 {
  const length = Math.hypot(x, y, z) || 1;
  return { x: x / length, y: y / length, z: z / length };
}

/** The direction that the side of a triangle faces from which its corners go counterclockwise. */
export const facing = (a: Position3, b: Position3, c: Position3) =>
  normalized(cross(minus(b, a), minus(c, a)));

/** `a` after `b`. */
export function product(a: Matrix, b: Matrix): Matrix {
  const result = new Float32Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let sum = 0;
      for (let i = 0; i < 4; i++) {
        sum += (a[i * 4 + row] ?? 0) * (b[column * 4 + i] ?? 0);
      }
      result[column * 4 + row] = sum;
    }
  }
  return result;
}

/** Makes far things small. `fieldOfView` is the height of the picture in degrees; `ratio` its width by its height. */
export function perspective(fieldOfView: number, ratio: number, near: number, far: number): Matrix {
  const scale = 1 / Math.tan((fieldOfView * Math.PI) / 360);
  const range = 1 / (near - far);
  // prettier-ignore
  return new Float32Array([
    scale / ratio, 0, 0, 0,
    0, scale, 0, 0,
    0, 0, (near + far) * range, -1,
    0, 0, 2 * near * far * range, 0,
  ]);
}

/** Moves the world in front of an eye that looks along the axes `right`, `up` and `forward`. */
export function lookFrom(
  eye: Position3,
  { right, up, forward }: Record<'right' | 'up' | 'forward', Position3>,
): Matrix {
  // prettier-ignore
  return new Float32Array([
    right.x, up.x, -forward.x, 0,
    right.y, up.y, -forward.y, 0,
    right.z, up.z, -forward.z, 0,
    -dot(right, eye), -dot(up, eye), dot(forward, eye), 1,
  ]);
}
