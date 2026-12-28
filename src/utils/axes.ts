import { AXIS_WAYS } from '../constants/axes';
import type { Axis } from '../enums/Axis';
import type { Position3 } from '../types/space';
import { dot } from './matrix';
import type { Ray } from './shapeList';

export const alongAxis = (from: Position3, axis: Axis, metres: number): Position3 => {
  const { x, y, z } = AXIS_WAYS[axis];
  return { x: from.x + x * metres, y: from.y + y * metres, z: from.z + z * metres };
};

/**
 * How many metres along an axis through a spot the point is that lies nearest to a ray. Undefined when the ray goes along
 * the axis, so that every point of it is as near.
 */
export function metresAlong(ray: Ray, through: Position3, axis: Axis): number | undefined {
  const way = AXIS_WAYS[axis];
  const { from, direction } = ray;
  const away = { x: through.x - from.x, y: through.y - from.y, z: through.z - from.z };
  const slant = dot(way, direction);
  const spread = 1 - slant * slant;
  if (spread < 1e-4) return undefined;
  return (slant * dot(direction, away) - dot(way, away)) / spread;
}
