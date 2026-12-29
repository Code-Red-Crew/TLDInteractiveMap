import { TENTHS_IN_RADIANS, THING_NUMBERS } from '../constants/terrainShapes';
import type { TerrainModel, TerrainThing } from '../data/terrainSchema';
import { addModel } from './buildingShapes';
import type { ShapeMesh } from './shapeMesh';

/** Docks, bridges, signs, fences and logs: one shape in all of its places, each with its own turn and size. */
export function addThing(
  mesh: ShapeMesh,
  { of, places }: TerrainThing,
  models: readonly TerrainModel[] = [],
  /** `wallCode`, for what can be hidden as a wall. */
  wall = 0,
  /** Metres to the east, up and to the south that all of its places are moved. */
  [movedEast, higher, south]: readonly [number, number, number] = [0, 0, 0],
) {
  const model = models[of];
  if (!model) return;
  for (let i = 0; i < places.length; i += THING_NUMBERS) {
    const [
      left = 0,
      height = 0,
      top = 0,
      yaw = 0,
      pitch = 0,
      roll = 0,
      long = 0,
      high = 0,
      deep = 0,
    ] = places.slice(i, i + THING_NUMBERS);
    const [cosYaw, sinYaw] = [Math.cos(yaw * TENTHS_IN_RADIANS), Math.sin(yaw * TENTHS_IN_RADIANS)];
    const [cosPitch, sinPitch] = [
      Math.cos(pitch * TENTHS_IN_RADIANS),
      Math.sin(pitch * TENTHS_IN_RADIANS),
    ];
    const [cosRoll, sinRoll] = [
      Math.cos(roll * TENTHS_IN_RADIANS),
      Math.sin(roll * TENTHS_IN_RADIANS),
    ];
    addModel(
      mesh,
      model,
      (x, y, z) => {
        const [u, v, w] = [(x * long) / 100, (y * high) / 100, (z * deep) / 100];
        // First around the axis to the south, then the one to the east, then the upright one.
        const [east, up] = [u * cosRoll - v * sinRoll, u * sinRoll + v * cosRoll];
        const [over, down] = [up * cosPitch - w * sinPitch, up * sinPitch + w * cosPitch];
        return {
          x: movedEast + left / 100 + east * cosYaw + down * sinYaw,
          y: higher + height / 100 + over,
          z: south + top / 100 - east * sinYaw + down * cosYaw,
        };
      },
      wall,
    );
  }
}
