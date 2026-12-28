import {
  ROAD_LINE,
  TRAIL_MARGIN,
  TRAIL_SLACK,
  TRAIL_STEP,
  TRAIL_STYLES,
} from '../constants/trails';
import type { Edit } from '../data/editsSchema';
import { EditKind } from '../enums/EditKind';
import { EditLayer } from '../enums/EditLayer';
import { TrailLook } from '../enums/TrailLook';
import type { Point } from '../types/geometry';

/** A dashed way on foot that is drawn into the map. */
export interface Trail {
  /** Names it by its line, so it has the same key after another export. */
  key: string;
  look: TrailLook;
  points: readonly Point[];
  isEdited: boolean;
}

const looks = Object.values(TrailLook);

const attributesOf = (look: TrailLook) => {
  const { color, width, dashes } = TRAIL_STYLES[look];
  return `fill="none" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dashes}" stroke-linejoin="round"`;
};

/** The look of the trails that a line of a map file draws. Undefined when it draws something else. */
const lookOf = (line: string) =>
  line.startsWith('<path d="')
    ? looks.find((look) => line.includes(attributesOf(look)))
    : undefined;

const lineOf = (points: readonly Point[]) =>
  `M${points.map(({ x, y }) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`).join('L')}`;

function keyOf(line: string): string {
  let hash = 7;
  for (let i = 0; i < line.length; i++) hash = (Math.imul(hash, 31) + line.charCodeAt(i)) | 0;
  return `trail-${(hash >>> 0).toString(36)}`;
}

/** Every trail of a map once. Each tile has the whole line of those that cross it. */
export function readTrails(tiles: readonly string[]): Trail[] {
  const trails = new Map<string, Trail>();
  for (const line of tiles.flatMap((tile) => tile.split('\n'))) {
    const look = lookOf(line);
    if (!look) continue;
    const path = line.slice('<path d="'.length, line.indexOf('" fill='));
    for (const part of path.split('M').slice(1)) {
      const key = keyOf(`${look} ${part}`);
      if (trails.has(key)) continue;
      const points = part.split('L').map((spot): Point => {
        const [x = NaN, y = NaN] = spot.trim().split(' ').map(Number);
        return { x, y };
      });
      trails.set(key, { key, look, points, isEdited: false });
    }
  }
  return [...trails.values()];
}

/** The part of the map that a tile shows. */
function boxOfTile(tile: string) {
  const [, x, y, width, height] =
    /viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/.exec(tile)?.map(Number) ?? [];
  if (x === undefined || y === undefined || width === undefined || height === undefined) {
    throw new Error('A map tile has no viewBox');
  }
  return { left: x, top: y, right: x + width, bottom: y + height };
}

/** The tile with these trails instead of its own. */
export function withTrails(tile: string, trails: readonly Trail[]): string {
  const { left, top, right, bottom } = boxOfTile(tile);
  const isNear = ({ points }: Trail) => {
    const [across, down] = [points.map(({ x }) => x), points.map(({ y }) => y)];
    return (
      Math.min(...across) < right + TRAIL_MARGIN &&
      Math.max(...across) > left - TRAIL_MARGIN &&
      Math.min(...down) < bottom + TRAIL_MARGIN &&
      Math.max(...down) > top - TRAIL_MARGIN
    );
  };
  const near = trails.filter(isNear);
  const drawn = looks.flatMap((look) => {
    const path = near.filter((trail) => trail.look === look).map(({ points }) => lineOf(points));
    return path.length > 0 ? [`<path d="${path.join('')}" ${attributesOf(look)}/>`] : [];
  });
  const lines = tile.split('\n').filter((line) => lookOf(line) === undefined);
  const roads = lines.findIndex((line) => line.includes(ROAD_LINE));
  if (roads === -1) throw new Error('A map tile has no line for the roads, which trails go under');
  return [...lines.slice(0, roads), ...drawn, ...lines.slice(roads)].join('\n');
}

/** The points of a line that are needed to stay within `slack` of it. */
export function fewerPoints(points: readonly Point[], slack = TRAIL_SLACK): Point[] {
  const [first, last] = [points[0], points.at(-1)];
  if (!first || !last || points.length < 3) return [...points];
  const [dx, dy] = [last.x - first.x, last.y - first.y];
  const length = Math.hypot(dx, dy);
  let [farthest, most] = [0, slack];
  points.forEach(({ x, y }, index) => {
    const [ax, ay] = [x - first.x, y - first.y];
    const away = length === 0 ? Math.hypot(ax, ay) : Math.abs(ax * dy - ay * dx) / length;
    if (away > most) [farthest, most] = [index, away];
  });
  if (farthest === 0) return [first, last];
  return [
    ...fewerPoints(points.slice(0, farthest + 1), slack).slice(0, -1),
    ...fewerPoints(points.slice(farthest), slack),
  ];
}

/**
 * The way that a smooth line has at `to`, for the `span` to one of its neighbours. A far neighbour counts less for it
 * than a near one: otherwise the line would shoot past a point that is close to the next one.
 */
function wayAt(before: Point, at: Point, after: Point, span: number, axis: 'x' | 'y'): number {
  const [near, far] = [
    Math.sqrt(Math.hypot(at.x - before.x, at.y - before.y)),
    Math.sqrt(Math.hypot(after.x - at.x, after.y - at.y)),
  ];
  // At an end, or where two points are the same, there is one neighbour only.
  if (near === 0 || far === 0) return ((after[axis] - before[axis]) / (near + far || 1)) * span;
  return (
    ((at[axis] - before[axis]) / near -
      (after[axis] - before[axis]) / (near + far) +
      (after[axis] - at[axis]) / far) *
    span
  );
}

/** A line that goes through the points without corners (a centripetal Catmull-Rom spline). */
export function smoothLine(points: readonly Point[]): Point[] {
  return points.flatMap((from, index) => {
    const to = points[index + 1];
    if (!to) return [from];
    const [before, after] = [points[index - 1] ?? from, points[index + 2] ?? to];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.round(length / TRAIL_STEP));
    const span = Math.sqrt(length);
    const at = (axis: 'x' | 'y', t: number) => {
      const [out, into] = [wayAt(before, from, to, span, axis), wayAt(from, to, after, span, axis)];
      const across = to[axis] - from[axis];
      return (
        from[axis] + t * (out + t * (3 * across - 2 * out - into + t * (out + into - 2 * across)))
      );
    };
    return Array.from({ length: steps }, (_, step) => ({
      x: at('x', step / steps),
      y: at('y', step / steps),
    }));
  });
}

export const isTrailEdit = ({ layer }: Edit) => layer === EditLayer.Trails;

/** The trails with their edits, new ones last. */
export function editedTrails(trails: readonly Trail[], edits: readonly Edit[]): Trail[] {
  const own = new Map(edits.filter(isTrailEdit).map((edit) => [edit.item, edit]));
  const edited = (edit: Edit | undefined): Trail[] =>
    edit?.kind === EditKind.Line
      ? [{ key: edit.item, look: edit.look, points: smoothLine(edit.points), isEdited: true }]
      : [];
  return [
    ...trails.flatMap((trail) => (own.has(trail.key) ? edited(own.get(trail.key)) : [trail])),
    ...[...own.values()].flatMap((edit) =>
      edit.kind === EditKind.Line && edit.isNew ? edited(edit) : [],
    ),
  ];
}

/** Edits of trails that the map does not have any more. */
export function staleTrailEdits(trails: readonly Trail[], edits: readonly Edit[]): Edit[] {
  const keys = new Set(trails.map(({ key }) => key));
  return edits.filter(
    (edit) =>
      isTrailEdit(edit) && !(edit.kind === EditKind.Line && edit.isNew) && !keys.has(edit.item),
  );
}

/** The trail next to a spot, if one is within `reach` map pixels. */
export function trailNear(
  trails: readonly Trail[],
  { x, y }: Point,
  reach: number,
): Trail | undefined {
  const away = ({ points }: Trail) =>
    Math.min(
      ...points.slice(1).map((to, index) => {
        const from = points[index] ?? to;
        const [dx, dy] = [to.x - from.x, to.y - from.y];
        const part = ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy || 1);
        const on = Math.min(Math.max(part, 0), 1);
        return Math.hypot(x - from.x - dx * on, y - from.y - dy * on);
      }),
    );
  return trails
    .map((trail) => ({ trail, far: away(trail) }))
    .filter(({ far }) => far <= reach)
    .sort((a, b) => a.far - b.far)[0]?.trail;
}
