import { CAVE_SIZES as SIZES, ROOM_COLORS as COLORS } from '../constants/rooms';
import type { Cave } from '../data/roomsSchema';
import type { Point } from '../types/geometry';
import type { Land, Position3 } from '../types/space';
import { groundAt } from './land';
import { ShapeMesh } from './shapeMesh';

/** Always the same number from 0 to 1 for the same spot. */
const chanceAt = ({ x, y }: Point) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;

/** The line with a corner about every `piece` metres: many small bends would look like a pleated curtain. */
function evenly(line: readonly Point[], piece: number): Point[] {
  const kept: Point[] = [];
  for (const point of line) {
    const last = kept.at(-1);
    const gap = last && Math.hypot(point.x - last.x, point.y - last.y);
    if (gap !== undefined && gap < piece * 0.6) continue;
    const parts = last && gap ? Math.max(1, Math.round(gap / piece)) : 1;
    for (let part = 1; last && part < parts; part++) {
      kept.push({
        x: last.x + ((point.x - last.x) * part) / parts,
        y: last.y + ((point.y - last.y) * part) / parts,
      });
    }
    kept.push(point);
  }
  return kept;
}

/** One corner of the rock around a cave, from the ground at its foot to its outer edge. */
interface Edge {
  foot: Position3;
  brow: Position3;
  back: Position3;
  base: Position3;
}

/** The rock along the edge of the ground, cut off so that the cave can be seen into, and open where players come in. */
export function caveShapes({ rims, ways }: Cave, land: Land): Float32Array {
  const mesh = new ShapeMesh();
  const metres = ([x, y]: readonly [number, number]): Point => ({
    x: x * land.metresPerPixel,
    y: y * land.metresPerPixel,
  });
  const openings = ways.map(metres);
  const isOpen = ({ x, y }: Point) =>
    openings.some((way) => Math.hypot(way.x - x, way.y - y) < SIZES.way);

  for (const rim of rims) {
    const line = evenly(rim.map(metres), SIZES.piece);
    if (line.length < 3) continue;
    const edges = line.map((point, index): Edge => {
      const before = line.at(index - 1) ?? point;
      const after = line[(index + 1) % line.length] ?? point;
      const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
      // Away from the ground, which is on the left.
      const away = { x: -(after.y - before.y) / length, y: (after.x - before.x) / length };
      const chance = chanceAt(point);
      const ground = groundAt(land, point.x, point.y);
      const top =
        ground + (isOpen(point) ? SIZES.open : SIZES.wall + (chance - 0.5) * 2 * SIZES.uneven);
      const at = (out: number, y: number): Position3 => ({
        x: point.x + away.x * out,
        y,
        z: point.y + away.y * out,
      });
      const thick = SIZES.lean + SIZES.thick * (0.7 + 0.6 * chance);
      return {
        foot: at(-0.1, ground - 0.4),
        brow: at(SIZES.lean * chance, top),
        back: at(thick, top - 0.3 * chance),
        base: at(thick + 0.2, land.lowest - SIZES.base),
      };
    });
    edges.forEach((from, index) => {
      const to = edges[(index + 1) % edges.length] ?? from;
      const color = index % 2 ? COLORS.rock : COLORS.rockOther;
      mesh.quad(from.foot, from.brow, to.brow, to.foot, color);
      mesh.quad(from.brow, from.back, to.back, to.brow, COLORS.rockTop);
      mesh.quad(from.back, from.base, to.base, to.back, color);
    });
  }
  return mesh.data();
}
