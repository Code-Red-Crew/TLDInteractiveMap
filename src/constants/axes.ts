import { Axis } from '../enums/Axis';
import type { Position3 } from '../types/space';

/** One metre along each axis. In a scene, y is up and z goes to the south. */
export const AXIS_WAYS: Record<Axis, Position3> = {
  [Axis.X]: { x: 1, y: 0, z: 0 },
  [Axis.Y]: { x: 0, y: 0, z: 1 },
  [Axis.Z]: { x: 0, y: 1, z: 0 },
};

/** As in other 3D programs: red, green, and blue for up. */
export const AXIS_COLORS: Record<Axis, string> = {
  [Axis.X]: '#f0445a',
  [Axis.Y]: '#7cc12f',
  [Axis.Z]: '#3f86f2',
};
