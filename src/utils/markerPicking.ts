import type { Point } from '../types/geometry';
import { rotatePoint } from './rotation';

/** An upright square badge: the middle of it, and its side. */
export interface Badge {
  center: Point;
  size: number;
}

/**
 * The topmost badge under a point: the last one drawn that covers it. Positions are measured on the map
 * that is turned by `rotation` degrees; the badges stay upright on the screen.
 */
export function badgeAt<T extends Badge>(
  badges: readonly T[],
  point: Point,
  rotation: number,
): T | undefined {
  return badges.findLast(({ center, size }) => {
    const upright = rotatePoint({ x: point.x - center.x, y: point.y - center.y }, rotation);
    return Math.max(Math.abs(upright.x), Math.abs(upright.y)) <= size / 2;
  });
}

/** The badge nearest to a point. */
export function nearestBadge<T extends Badge>(
  badges: readonly T[],
  { x, y }: Point,
): T | undefined {
  let nearest: T | undefined;
  let shortest = Infinity;
  for (const badge of badges) {
    const distance = Math.hypot(badge.center.x - x, badge.center.y - y);
    if (distance < shortest) {
      nearest = badge;
      shortest = distance;
    }
  }
  return nearest;
}

/** The nearest badge in a direction: within 45 degrees of it, so the four arrow keys reach every side. */
export function badgeTowards<T extends Badge>(
  badges: readonly T[],
  from: Point,
  direction: Point,
): T | undefined {
  return nearestBadge(
    badges.filter(({ center }) => {
      const x = center.x - from.x;
      const y = center.y - from.y;
      const along = x * direction.x + y * direction.y;
      const across = Math.abs(x * direction.y - y * direction.x);
      return along > 0 && across <= along;
    }),
    from,
  );
}
