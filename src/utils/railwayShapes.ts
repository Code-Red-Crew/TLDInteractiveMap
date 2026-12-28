import { RAIL_GAUGE, RAILWAY_SIZES, SHAPE_COLORS as COLORS } from '../constants/terrainShapes';
import type { Land, Position3 } from '../types/space';
import { groundAt } from './land';
import { ShapeFrame } from './shapeFrame';
import type { Outline, ShapeMesh } from './shapeMesh';

/** The middle of a track: points on its bed, in metres. */
export type Track = readonly Position3[];

const { bed, sleeper, rail, trestle, bridgeFrom, onTrack } = RAILWAY_SIZES;

/** From the bed to where wheels stand. */
const railTop = sleeper.height + rail.height;

export function readTracks(
  rails: readonly (readonly number[])[],
  { metresPerPixel }: Pick<Land, 'metresPerPixel'>,
): Track[] {
  return rails.map((list) =>
    Array.from({ length: list.length / 3 }, (_, i) => ({
      x: (list[3 * i] ?? 0) * metresPerPixel,
      y: list[3 * i + 2] ?? 0,
      z: (list[3 * i + 1] ?? 0) * metresPerPixel,
    })),
  );
}

const partWay = (from: Position3, to: Position3, part: number): Position3 => ({
  x: from.x + (to.x - from.x) * part,
  y: from.y + (to.y - from.y) * part,
  z: from.z + (to.z - from.z) * part,
});

const lengthOf = (from: Position3, to: Position3) => Math.hypot(to.x - from.x, to.z - from.z);

const pieces = (track: Track) =>
  track.slice(1).flatMap((to, index) => {
    const from = track[index];
    const length = from ? lengthOf(from, to) : 0;
    return from && length > 0 ? [{ from, to, length }] : [];
  });

/** To the right of the way along a track at each of its points, one metre long. */
function sidesOf(track: Track) {
  return track.map((point, index) => {
    const [before, after] = [track[index - 1] ?? point, track[index + 1] ?? point];
    const length = lengthOf(before, after) || 1;
    return { x: -(after.z - before.z) / length, z: (after.x - before.x) / length };
  });
}

/**
 * Two rails on sleepers. On the land they lie on a bed of gravel, on a bridge they do not. A bridge that is not one of
 * the `decks` of the map gets a trestle.
 */
export function addTrack(
  mesh: ShapeMesh,
  land: Land,
  track: Track,
  decks: readonly Outline[] = [],
) {
  const sides = sidesOf(track);
  const at = (index: number, aside: number, lift: number): Position3 => {
    const point = track[index] ?? { x: 0, y: 0, z: 0 };
    const side = sides[index] ?? { x: 0, z: 0 };
    return { x: point.x + side.x * aside, y: point.y + lift, z: point.z + side.z * aside };
  };
  /** Something flat along a piece of the track, from left to right. */
  const strip = (
    index: number,
    [left, leftLift]: readonly [number, number],
    [right, rightLift]: readonly [number, number],
    color: string,
  ) => {
    mesh.quad(
      at(index, left, leftLift),
      at(index, right, rightLift),
      at(index + 1, right, rightLift),
      at(index + 1, left, leftLift),
      color,
    );
  };
  const isOnBridge = ({ x, y, z }: Position3) => y - groundAt(land, x, z) > bridgeFrom;
  for (let index = 0; index < track.length - 1; index++) {
    const [from, to] = [track[index], track[index + 1]];
    if (!from || !to) continue;
    if (!isOnBridge(from) && !isOnBridge(to)) {
      const [top, bottom] = [bed.top / 2, bed.bottom / 2];
      strip(index, [-top, 0], [top, 0], COLORS.bed);
      strip(index, [-bottom, -bed.depth], [-top, 0], COLORS.bed);
      strip(index, [top, 0], [bottom, -bed.depth], COLORS.bed);
    }
    for (const middle of [-RAIL_GAUGE / 2, RAIL_GAUGE / 2]) {
      const [left, right] = [middle - rail.width / 2, middle + rail.width / 2];
      strip(index, [left, railTop], [right, railTop], COLORS.rail);
      strip(index, [left, sleeper.height], [left, railTop], COLORS.rail);
      strip(index, [right, railTop], [right, sleeper.height], COLORS.rail);
    }
  }
  addSleepers(mesh, track);
  addTrestle(
    mesh,
    land,
    pieces(track).flatMap(({ from, to, length }) =>
      Array.from({ length: Math.ceil(length / trestle.every) }, (_, i) => ({
        spot: partWay(from, to, Math.min((i * trestle.every) / length, 1)),
        aside: { x: -(to.z - from.z) / length, z: (to.x - from.x) / length },
      })),
    ),
    decks,
  );
}

interface Bent {
  spot: Position3;
  /** Across the track, one metre long. */
  aside: { x: number; z: number };
}

/** Two posts under each of the spots, further apart at their feet, with beams between them. */
function addTrestle(
  mesh: ShapeMesh,
  land: Land,
  bents: readonly Bent[],
  decks: readonly Outline[],
) {
  const { half, spread, beam, post, highest } = trestle;
  for (const { spot, aside } of bents) {
    const ground = groundAt(land, spot.x, spot.z);
    const height = spot.y - ground;
    // Over a chasm hangs what is left of a bridge.
    if (height < bridgeFrom || height > highest) continue;
    if (decks.some((deck) => isInside(spot, deck))) continue;
    const frame = new ShapeFrame(mesh, { x: 0, z: 0, angle: 0 });
    const at = (side: number, down: number): Position3 => ({
      x: spot.x + aside.x * side * (half + down * spread),
      y: spot.y - 0.1 - down,
      z: spot.z + aside.z * side * (half + down * spread),
    });
    for (const side of [-1, 1]) {
      frame.beam(at(side, 0), at(side, height + 0.5), post, COLORS.woodDark);
    }
    for (let down = 0; down < height; down += beam) {
      frame.beam(at(-1, down), at(1, down), post, COLORS.woodDark);
      const next = Math.min(down + beam, height);
      frame.beam(at(-1, down), at(1, next), post / 2, COLORS.pole);
    }
  }
}

function addSleepers(mesh: ShapeMesh, track: Track) {
  let next = sleeper.every / 2;
  for (const { from, to, length } of pieces(track)) {
    const along = { x: (to.x - from.x) / length, z: (to.z - from.z) / length };
    for (; next < length; next += sleeper.every) {
      const middle = partWay(from, to, next / length);
      const corner = (end: number, side: number, lift: number): Position3 => ({
        x: middle.x + (along.x * end * sleeper.width) / 2 - (along.z * side * sleeper.length) / 2,
        y: middle.y + lift,
        z: middle.z + (along.z * end * sleeper.width) / 2 + (along.x * side * sleeper.length) / 2,
      });
      const { height } = sleeper;
      mesh.quad(
        corner(-1, -1, height),
        corner(-1, 1, height),
        corner(1, 1, height),
        corner(1, -1, height),
        COLORS.sleeper,
      );
      for (const end of [-1, 1]) {
        mesh.quad(
          corner(end, -end, -0.05),
          corner(end, -end, height),
          corner(end, end, height),
          corner(end, end, -0.05),
          COLORS.sleeper,
        );
      }
    }
    next -= length;
  }
}

export interface OnTrack {
  /** Between the rails, as high as they are. */
  spot: Position3;
  /** The direction of the track that is nearest to that of the train, in degrees. */
  angle: number;
  /** How much higher it gets for each metre in that direction. */
  slope: number;
}

/** Where a train stands on a track. Undefined for one that lies beside it. */
export function onTrackAt(
  tracks: readonly Track[],
  { x, z, angle }: { x: number; z: number; angle: number },
): OnTrack | undefined {
  let nearest: { away: number; found: OnTrack } | undefined;
  for (const { from, to, length } of tracks.flatMap(pieces)) {
    const [alongX, alongZ] = [(to.x - from.x) / length, (to.z - from.z) / length];
    const reached = (x - from.x) * alongX + (z - from.z) * alongZ;
    const spot = partWay(from, to, Math.min(Math.max(reached / length, 0), 1));
    const away = Math.hypot(x - spot.x, z - spot.z);
    if (away > onTrack.reach || (nearest && away >= nearest.away)) continue;
    const direction = (Math.atan2(alongZ, alongX) * 180) / Math.PI;
    // From -180 to 180. Trains stand on it either way around.
    const turn = ((((angle - direction + 180) % 360) + 360) % 360) - 180;
    const isBackwards = Math.abs(turn) > 90;
    if ((isBackwards ? 180 - Math.abs(turn) : Math.abs(turn)) > onTrack.turn) continue;
    const slope = (to.y - from.y) / length;
    nearest = {
      away,
      found: {
        spot: { ...spot, y: spot.y + railTop },
        angle: isBackwards ? direction + 180 : direction,
        slope: isBackwards ? -slope : slope,
      },
    };
  }
  return nearest?.found;
}

const isInside = ({ x, z }: { x: number; z: number }, outline: Outline) =>
  outline.reduce((isIn, a, index) => {
    const b = outline[(index + 1) % outline.length] ?? a;
    const crosses = a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x;
    return crosses ? !isIn : isIn;
  }, false);

/**
 * How high the deck of a bridge is at a spot: as the track that goes over it is at its nearest point. Undefined for an
 * outline without a track.
 */
export function trackOver(
  tracks: readonly Track[],
  outline: Outline,
): ((spot: { x: number; z: number }) => number) | undefined {
  const every = 3;
  const over = tracks
    .flatMap(pieces)
    .flatMap(({ from, to, length }) =>
      Array.from({ length: Math.ceil(length / every) + 1 }, (_, i) =>
        partWay(from, to, Math.min((i * every) / length, 1)),
      ).filter((spot) => isInside(spot, outline)),
    );
  const [first] = over;
  if (!first) return undefined;
  return ({ x, z }) => {
    const away = (spot: Position3) => Math.hypot(spot.x - x, spot.z - z);
    return over.reduce((best, spot) => (away(spot) < away(best) ? spot : best), first).y;
  };
}
