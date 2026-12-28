import { SHAPE_COLORS, SHAPE_SIZES } from '../constants/terrainShapes';
import type { TerrainRope } from '../data/terrainSchema';
import type { ClimbEnds, Position3 } from '../types/space';
import { ShapeFrame } from './shapeFrame';
import type { ShapeMesh } from './shapeMesh';

/** The points of a rope in metres, from its anchor down. */
export const ropePoints = ({ points }: Pick<TerrainRope, 'points'>): Position3[] =>
  Array.from({ length: points.length / 3 }, (_, i) => ({
    x: (points[3 * i] ?? 0) / 100,
    y: (points[3 * i + 1] ?? 0) / 100,
    z: (points[3 * i + 2] ?? 0) / 100,
  }));

/** The top of each rope, where it is tied, and its foot, by the ids of their markers. */
export const climbEnds = (ropes: readonly TerrainRope[]): ReadonlyMap<string, ClimbEnds> =>
  new Map(
    ropes.flatMap((rope): [string, ClimbEnds][] => {
      const points = ropePoints(rope);
      const [top, bottom] = [points[0], points.at(-1)];
      return top && bottom ? [[rope.marker, { top, bottom }]] : [];
    }),
  );

/** A rope down a cliff. Where the player has to bring one, dashes in the colour of its badge show where it goes. */
export function addRope(mesh: ShapeMesh, rope: TerrainRope) {
  const { thickness, dash, gap } = SHAPE_SIZES.rope;
  const frame = new ShapeFrame(mesh, { x: 0, z: 0, angle: 0 });
  const points = ropePoints(rope);
  points.slice(1).forEach((to, index) => {
    const from = points[index] ?? to;
    if (rope.hasRope) {
      frame.beam(from, to, thickness, SHAPE_COLORS.rope);
      return;
    }
    const length = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);
    const at = (metres: number): Position3 => {
      const part = Math.min(metres / length, 1);
      return {
        x: from.x + (to.x - from.x) * part,
        y: from.y + (to.y - from.y) * part,
        z: from.z + (to.z - from.z) * part,
      };
    };
    for (let start = 0; start < length; start += dash + gap) {
      frame.beam(at(start), at(start + dash), thickness, SHAPE_COLORS.ropeMissing);
    }
  });
}
