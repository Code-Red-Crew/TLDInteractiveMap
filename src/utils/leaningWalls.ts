import { LEANING_WALLS as LIMITS } from '../constants/rooms';
import type { Room } from '../data/roomsSchema';

type Wall = Room['low'][number];

/** A wall under a sloping roof: `top` is where it is at the higher cut, `out` how far beside that it is at the lower one. */
export interface LeaningWall {
  top: Wall;
  /** Pixels to the right of `top`, walking along it; to the left if negative. */
  out: number;
}

const lengthOf = ([x0, y0, x1, y1]: Wall) => Math.hypot(x1 - x0, y1 - y0);

/** How far a wall is beside another one, and which share of that one it stands along. Nothing if they are not parallel. */
function beside(wall: Wall, other: Wall): { out: number; share: number } | undefined {
  const length = lengthOf(wall);
  const otherLength = lengthOf(other);
  if (!length || !otherLength) return undefined;
  const [x, y] = [(wall[2] - wall[0]) / length, (wall[3] - wall[1]) / length];
  const across = ((other[3] - other[1]) * x - (other[2] - other[0]) * y) / otherLength;
  if (Math.abs(across) > LIMITS.turned) return undefined;
  const along = [0, 2].map(
    (end) => ((other[end] ?? 0) - wall[0]) * x + ((other[end + 1] ?? 0) - wall[1]) * y,
  );
  const [start, end] = [Math.max(0, Math.min(...along)), Math.min(length, Math.max(...along))];
  const middle = [
    (other[0] + other[2]) / 2 - wall[0],
    (other[1] + other[3]) / 2 - wall[1],
  ] as const;
  return { out: middle[1] * x - middle[0] * y, share: Math.max(0, end - start) / length };
}

/** Which share of a wall has one of the others over or under it. */
const sharedWith = (wall: Wall, others: readonly Wall[]) =>
  others.reduce((sum, other) => {
    const found = beside(wall, other);
    const reach = (wall[4] + other[4]) / 2;
    return found && Math.abs(found.out) <= reach ? sum + found.share : sum;
  }, 0);

/**
 * Finds the walls that lean inwards, as under a roof. The two cuts through a building meet them at different spots, so they
 * would look like two walls beside each other, the inner one in the air.
 */
export function findLeaning({ low, high }: Pick<Room, 'low' | 'high'>, pixelsPerMetre: number) {
  const leaning: LeaningWall[] = [];
  const knees = new Set<Wall>();
  const upright: Wall[] = [];
  for (const top of high) {
    const isInTheAir =
      lengthOf(top) >= LIMITS.shortest * pixelsPerMetre && sharedWith(top, low) < LIMITS.little;
    const nearest = isInTheAir
      ? low
          .flatMap((knee) => {
            const found = beside(top, knee);
            const isNear =
              found &&
              found.share >= LIMITS.most &&
              Math.abs(found.out) <= LIMITS.farthest * pixelsPerMetre;
            return isNear && sharedWith(knee, high) < LIMITS.little
              ? [{ knee, out: found.out }]
              : [];
          })
          .sort((a, b) => Math.abs(a.out) - Math.abs(b.out))[0]
      : undefined;
    if (nearest) {
      leaning.push({ top, out: nearest.out });
      knees.add(nearest.knee);
    } else upright.push(top);
  }
  return { leaning, knees, upright };
}
