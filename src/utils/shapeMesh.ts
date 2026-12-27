import { Pattern } from '../enums/Pattern';
import type { Position3 } from '../types/space';
import { GrowingList } from './growingList';
import { facing } from './matrix';

/** "#8b6a4b" as three numbers from 0 to 1. */
export function colorParts(hex: string): readonly [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

/** A colour, what is drawn on it, and how strong that is, from 0 to 1. */
export interface Paint {
  color: readonly [number, number, number];
  pattern: Pattern;
  strength: number;
  /** Of a wall that can be hidden: `wallCode`. */
  wall?: number;
}

/** A plain colour can be written as it is. */
export type Tone = string | Paint;

const paintOf = (tone: Tone): Paint =>
  typeof tone === 'string'
    ? { color: colorParts(tone), pattern: Pattern.Plain, strength: 0 }
    : tone;

/** An outline on the ground, clockwise as seen from above. */
export type Outline = readonly { x: number; z: number }[];

/** Collects triangles of one colour each. A side is lit from where its corners go counterclockwise. */
export class ShapeMesh {
  /**
   * For each corner: the position, the direction of its side and the colour, three numbers each. Then the pattern, with
   * its strength as the part after the point, and for a wall its `wallCode` in front.
   */
  private readonly numbers = new GrowingList((length) => new Float32Array(length));

  triangle(a: Position3, b: Position3, c: Position3, color: Tone) {
    const normal = facing(a, b, c);
    const { color: parts, pattern, strength, wall = 0 } = paintOf(color);
    const [red, green, blue] = parts;
    const made = wall + pattern + Math.min(strength, 0.99);
    const add = ({ x, y, z }: Position3) => {
      this.numbers.push(x, y, z, normal.x, normal.y, normal.z, red, green, blue, made);
    };
    add(a);
    add(b);
    add(c);
  }

  quad(a: Position3, b: Position3, c: Position3, d: Position3, color: Tone) {
    this.triangle(a, b, c, color);
    this.triangle(a, c, d, color);
  }

  /** A box that is turned in any way: `at` gives its corners, each of its three sides from -1 to 1. */
  solid(at: (along: number, up: number, out: number) => Position3, tone: Tone) {
    const corner = (along: number, out: number, up: number) => at(along, up, out);
    const [a, b, c, d] = [
      corner(-1, -1, -1),
      corner(1, -1, -1),
      corner(1, 1, -1),
      corner(-1, 1, -1),
    ];
    const [e, f, g, h] = [corner(-1, -1, 1), corner(1, -1, 1), corner(1, 1, 1), corner(-1, 1, 1)];
    this.quad(a, e, f, b, tone);
    this.quad(b, f, g, c, tone);
    this.quad(c, g, h, d, tone);
    this.quad(d, h, e, a, tone);
    this.quad(e, h, g, f, tone);
    this.quad(a, b, c, d, tone);
  }

  /** Walls around an outline, open at the top and the bottom. */
  walls(outline: Outline, bottom: number, top: number, color: Tone) {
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
  lid(outline: Outline, triangles: readonly number[], height: number, color: Tone) {
    this.cover(
      outline.map(({ x, z }) => ({ x, y: height, z })),
      triangles,
      color,
    );
  }

  /** The same for corners that each have their own height. */
  cover(corners: readonly Position3[], triangles: readonly number[], color: Tone) {
    const point = (index: number | undefined) => corners[index ?? 0] ?? { x: 0, y: 0, z: 0 };
    for (let i = 0; i < triangles.length; i += 3) {
      this.triangle(point(triangles[i]), point(triangles[i + 2]), point(triangles[i + 1]), color);
    }
  }

  /** A box on an outline of four corners. */
  box(outline: Outline, bottom: number, top: number, sides: Tone, lid = sides) {
    this.walls(outline, bottom, top, sides);
    this.lid(outline, [0, 1, 2, 0, 2, 3], top, lid);
  }

  /** A cone, or with a `topRadius` a round pole, around a line up from the origin. */
  cone(
    { radius, topRadius = 0, sides }: { radius: number; topRadius?: number; sides: number },
    bottom: number,
    top: number,
    color: Tone,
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
    return this.numbers.data();
  }
}
