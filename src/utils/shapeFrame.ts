import { SHAPE_COLORS, WHEEL_HUB, WHEEL_SIDES, type SHAPE_SIDES } from '../constants/terrainShapes';
import type { Position3 } from '../types/space';
import type { ShapeMesh } from './shapeMesh';

/** From one number to another. */
export type Span = readonly [from: number, to: number];

export type Side = (typeof SHAPE_SIDES)[number];

/** The middle of a shape on the ground, and how far it is turned, in degrees clockwise. */
export interface FramePlace {
  x: number;
  z: number;
  angle: number;
  /** For a slope: how much higher it is for each metre to the east and to the south of a spot. */
  tilt?: { x: number; z: number; east: number; south: number };
}

export interface Wheel {
  radius: number;
  width: number;
}

/**
 * Builds a shape around its own middle: u goes along it, v across it to the front, both in metres. Heights are those of
 * the map. So a house can be described without thinking of where it stands and how it is turned.
 */
export class ShapeFrame {
  readonly mesh: ShapeMesh;
  private readonly place: FramePlace;

  constructor(mesh: ShapeMesh, place: FramePlace) {
    this.mesh = mesh;
    this.place = place;
  }

  at(u: number, v: number, y: number): Position3 {
    const turn = (this.place.angle * Math.PI) / 180;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const { tilt } = this.place;
    const x = this.place.x + u * cos - v * sin;
    const z = this.place.z + u * sin + v * cos;
    const higher = tilt ? (x - tilt.x) * tilt.east + (z - tilt.z) * tilt.south : 0;
    return { x, y: y + higher, z };
  }

  /** The same middle, turned by a quarter more: what was along the shape is now across it. */
  quarterTurned(): ShapeFrame {
    return this.turned(Math.PI / 2);
  }

  /** The same middle, turned clockwise by more radians. */
  turned(radians: number): ShapeFrame {
    const angle = this.place.angle + (radians * 180) / Math.PI;
    return new ShapeFrame(this.mesh, { ...this.place, angle });
  }

  /** The same direction, with its middle moved. */
  moved(u: number, v: number): ShapeFrame {
    const { x, z } = this.at(u, v, 0);
    return new ShapeFrame(this.mesh, { ...this.place, x, z });
  }

  /** A box. Its top can be smaller by `taper` metres on each side, as of a rock. */
  box([u0, u1]: Span, [v0, v1]: Span, [y0, y1]: Span, color: string, top = color, taper = 0) {
    const low = [
      this.at(u0, v0, y0),
      this.at(u1, v0, y0),
      this.at(u1, v1, y0),
      this.at(u0, v1, y0),
    ] as const;
    const high = [
      this.at(u0 + taper, v0 + taper, y1),
      this.at(u1 - taper, v0 + taper, y1),
      this.at(u1 - taper, v1 - taper, y1),
      this.at(u0 + taper, v1 - taper, y1),
    ] as const;
    const [a, b, c, d] = low;
    const [e, f, g, h] = high;
    this.mesh.quad(a, e, f, b, color);
    this.mesh.quad(b, f, g, c, color);
    this.mesh.quad(c, g, h, d, color);
    this.mesh.quad(d, h, e, a, color);
    this.mesh.quad(e, h, g, f, top);
  }

  /** A round wheel whose axle goes across the shape, with its middle at a height. */
  wheel([u, v]: readonly [u: number, v: number], y: number, { radius, width }: Wheel) {
    const at = (part: number, size: number, side: number) => {
      const angle = (part / WHEEL_SIDES) * 2 * Math.PI;
      const out = v + side * (width / 2);
      return this.at(u + Math.cos(angle) * size, out, y + Math.sin(angle) * size);
    };
    const hub = radius * WHEEL_HUB;
    for (let part = 0; part < WHEEL_SIDES; part++) {
      this.mesh.quad(
        at(part + 1, radius, -1),
        at(part + 1, radius, 1),
        at(part, radius, 1),
        at(part, radius, -1),
        SHAPE_COLORS.wheel,
      );
      for (const side of [-1, 1]) {
        const [from, to] = side > 0 ? [part, part + 1] : [part + 1, part];
        this.mesh.quad(
          at(from, radius, side),
          at(to, radius, side),
          at(to, hub, side),
          at(from, hub, side),
          SHAPE_COLORS.wheel,
        );
        this.mesh.triangle(
          at(from, hub, side),
          at(to, hub, side),
          at(0, 0, side),
          SHAPE_COLORS.hub,
        );
      }
    }
  }

  /** Something flat on a wall of a box of `length` by `width`: from `s0` to `s1` along the wall, as thick as `out`. */
  onWall(
    side: Side,
    [length, width]: readonly [number, number],
    [s0, s1]: Span,
    heights: Span,
    out: number,
    color: string,
  ) {
    const inside = 0.05;
    const [halfLength, halfWidth] = [length / 2, width / 2];
    const spans: Record<Side, readonly [Span, Span]> = {
      front: [
        [s0, s1],
        [halfWidth - inside, halfWidth + out],
      ],
      back: [
        [s0, s1],
        [-halfWidth - out, inside - halfWidth],
      ],
      right: [
        [halfLength - inside, halfLength + out],
        [s0, s1],
      ],
      left: [
        [-halfLength - out, inside - halfLength],
        [s0, s1],
      ],
    };
    const [u, v] = spans[side];
    this.box(u, v, heights, color);
  }

  /**
   * A shape with the same outline at every height. Its corners go clockwise as seen from above, and all of them can be
   * seen from its middle.
   */
  prism(
    corners: readonly (readonly [u: number, v: number])[],
    [y0, y1]: Span,
    color: string,
    top = color,
  ) {
    const middle = corners.reduce(
      ([sumU, sumV], [u, v]) => [sumU + u / corners.length, sumV + v / corners.length] as const,
      [0, 0] as const,
    );
    corners.forEach((from, index) => {
      const to = corners[(index + 1) % corners.length] ?? from;
      this.mesh.quad(
        this.at(...from, y0),
        this.at(...from, y1),
        this.at(...to, y1),
        this.at(...to, y0),
        color,
      );
      this.mesh.triangle(this.at(...from, y1), this.at(...middle, y1), this.at(...to, y1), top);
    });
  }

  /**
   * A roof with two slopes on a box of `length` by `width`, and the walls below it at both ends. The ridge goes along
   * the longer side, or along u or v when `along` says so.
   */
  roof(
    [length, width]: readonly [number, number],
    [eaves, ridge]: Span,
    { overhang, thickness, along }: { overhang: number; thickness: number; along?: 'u' | 'v' },
    colors: { top: string; edge: string; wall: string },
  ) {
    const isAlong = along === undefined ? length >= width : along === 'u';
    const [half, halfWidth] = isAlong ? [length / 2, width / 2] : [width / 2, length / 2];
    const at = (along: number, across: number, y: number) =>
      isAlong ? this.at(along, across, y) : this.at(-across, along, y);
    for (const end of [-1, 1] as const) {
      const [first, second] = [
        at(end * half, -end * halfWidth, eaves),
        at(end * half, end * halfWidth, eaves),
      ];
      this.mesh.triangle(first, at(end * half, 0, ridge), second, colors.wall);
    }
    const reach = half + overhang;
    const reachAcross = halfWidth + overhang;
    // The eaves hang as low as the slope takes them.
    const low = eaves - (overhang * (ridge - eaves)) / halfWidth;
    for (const side of [-1, 1] as const) {
      const eave = (along: number, y: number) => at(along * side * reach, side * reachAcross, y);
      const top = (along: number, y: number) => at(along * side * reach, 0, y);
      const [over, overRidge] = [low + thickness, ridge + thickness];
      this.mesh.quad(
        eave(1, over),
        top(1, overRidge),
        top(-1, overRidge),
        eave(-1, over),
        colors.top,
      );
      this.mesh.quad(eave(1, low), eave(1, over), eave(-1, over), eave(-1, low), colors.edge);
      this.mesh.quad(top(1, ridge), top(1, overRidge), eave(1, over), eave(1, low), colors.edge);
      this.mesh.quad(
        eave(-1, low),
        eave(-1, over),
        top(-1, overRidge),
        top(-1, ridge),
        colors.edge,
      );
    }
  }

  /** A beam between two points, square and `thickness` wide. */
  beam(from: Position3, to: Position3, thickness: number, color: string) {
    const half = thickness / 2;
    const isUpright = Math.abs(to.y - from.y) > Math.hypot(to.x - from.x, to.z - from.z);
    // Around an upright beam to the sides, around the others up and to the side.
    const length = Math.hypot(to.x - from.x, to.z - from.z) || 1;
    const aside = { x: (-(to.z - from.z) / length) * half, z: ((to.x - from.x) / length) * half };
    const corner = (point: Position3, a: number, b: number): Position3 =>
      isUpright
        ? { x: point.x + a * half, y: point.y, z: point.z + b * half }
        : { x: point.x + aside.x * a, y: point.y + b * half, z: point.z + aside.z * a };
    const around = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ] as const;
    around.forEach(([a, b], index) => {
      const [c, d] = around[(index + 1) % 4] ?? around[0];
      this.mesh.quad(
        corner(from, a, b),
        corner(to, a, b),
        corner(to, c, d),
        corner(from, c, d),
        color,
      );
    });
  }
}
