import { CORNER_NUMBERS } from '../constants/terrainShapes';
import type { Point } from '../types/geometry';

export interface PictureSide {
  corners: readonly [Point, Point, Point];
  color: string;
}

/** Looks from the south-east, a little from above. */
const across = { x: Math.SQRT1_2, z: -Math.SQRT1_2 };
const steep = 0.5;

/** A small picture of a shape from `ShapeMesh`: its sides in a square of this size, the farthest first. */
export function pictureOf(numbers: Float32Array, size: number): PictureSide[] {
  const spots = Array.from({ length: numbers.length / CORNER_NUMBERS }, (_, i) => {
    const [x = 0, y = 0, z = 0] = numbers.subarray(i * CORNER_NUMBERS, i * CORNER_NUMBERS + 3);
    const near = (x + z) * Math.SQRT1_2;
    return {
      x: x * across.x + z * across.z,
      y: near * steep - y * Math.sqrt(1 - steep * steep),
      near: near * Math.sqrt(1 - steep * steep) + y * steep,
    };
  });
  const low = { x: Infinity, y: Infinity };
  const high = { x: -Infinity, y: -Infinity };
  for (const { x, y } of spots) {
    low.x = Math.min(low.x, x);
    low.y = Math.min(low.y, y);
    high.x = Math.max(high.x, x);
    high.y = Math.max(high.y, y);
  }
  const margin = size * 0.06;
  const scale = (size - 2 * margin) / Math.max(high.x - low.x, high.y - low.y, 0.001);
  const onPicture = ({ x, y }: Point): Point => ({
    x: size / 2 + (x - (low.x + high.x) / 2) * scale,
    y: size / 2 + (y - (low.y + high.y) / 2) * scale,
  });

  const sides = [];
  for (let i = 0; i + 2 < spots.length; i += 3) {
    const [a, b, c] = [spots[i], spots[i + 1], spots[i + 2]];
    if (!a || !b || !c) continue;
    const [, up = 0, south = 0, red = 0, green = 0, blue = 0] = numbers.subarray(
      i * CORNER_NUMBERS + 3,
      i * CORNER_NUMBERS + 9,
    );
    const light = 0.72 + 0.22 * up + 0.06 * south;
    const channels = [red, green, blue].map((part) => Math.round(255 * part * light));
    sides.push({
      near: a.near + b.near + c.near,
      corners: [onPicture(a), onPicture(b), onPicture(c)] as const,
      color: `rgb(${channels.join(' ')})`,
    });
  }
  return sides.sort((a, b) => a.near - b.near);
}
