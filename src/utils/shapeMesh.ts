import type { Position3 } from '../types/space';
import { facing } from './matrix';

/** "#8b6a4b" as three numbers from 0 to 1. */
export function colorParts(hex: string): readonly [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** An outline on the ground, clockwise as seen from above. */
export type Outline = readonly { x: number; z: number }[];

/** Collects triangles of one colour each. A side is lit from where its corners go counterclockwise. */
export class ShapeMesh {
  /** For each corner: the position, the direction of its side and the colour, three numbers each. */
  private readonly numbers: number[] = [];

  triangle(a: Position3, b: Position3, c: Position3, color: string) {
    const normal = facing(a, b, c);
    const parts = colorParts(color);
    for (const { x, y, z } of [a, b, c]) {
      this.numbers.push(x, y, z, normal.x, normal.y, normal.z, ...parts);
    }
  }

  quad(a: Position3, b: Position3, c: Position3, d: Position3, color: string) {
    this.triangle(a, b, c, color);
    this.triangle(a, c, d, color);
  }

  /** Walls around an outline, open at the top and the bottom. */
  walls(outline: Outline, bottom: number, top: number, color: string) {
    outline.forEach((from, index) => {
      const to = outline[(index + 1) % outline.length] ?? from;
      this.quad(
        { ...from, y: bottom },
        { ...from, y: top },
        { ...to, y: top },
        { ...to, y: bottom },
        color,
      );
    });
  }

  /** Fills an outline at one height, seen from above. `triangles` names its points, three at a time. */
  lid(outline: Outline, triangles: readonly number[], height: number, color: string) {
    this.cover(
      outline.map(({ x, z }) => ({ x, y: height, z })),
      triangles,
      color,
    );
  }

  /** The same for corners that each have their own height. */
  cover(corners: readonly Position3[], triangles: readonly number[], color: string) {
    const point = (index: number | undefined) => corners[index ?? 0] ?? { x: 0, y: 0, z: 0 };
    for (let i = 0; i < triangles.length; i += 3) {
      this.triangle(point(triangles[i]), point(triangles[i + 2]), point(triangles[i + 1]), color);
    }
  }

  /** A box on an outline of four corners. */
  box(outline: Outline, bottom: number, top: number, sides: string, lid = sides) {
    this.walls(outline, bottom, top, sides);
    this.lid(outline, [0, 1, 2, 0, 2, 3], top, lid);
  }

  /** A cone, or with a `topRadius` a round pole, around a line up from the origin. */
  cone(
    { radius, topRadius = 0, sides }: { radius: number; topRadius?: number; sides: number },
    bottom: number,
    top: number,
    color: string,
  ) {
    const point = (index: number, distance: number, y: number) => {
      const angle = (index / sides) * 2 * Math.PI;
      return { x: Math.cos(angle) * distance, y, z: Math.sin(angle) * distance };
    };
    for (let side = 0; side < sides; side++) {
      const [a, b] = [point(side, radius, bottom), point(side + 1, radius, bottom)];
      const [c, d] = [point(side + 1, topRadius, top), point(side, topRadius, top)];
      if (topRadius === 0) this.triangle(a, d, b, color);
      else this.quad(a, d, c, b, color);
    }
  }

  data(): Float32Array {
    return new Float32Array(this.numbers);
  }
}
