import { CAVE_SCALE } from '../constants/terrain';
import type { FloorIn3D } from '../data/roomsSchema';
import { FloorShape } from '../enums/FloorShape';
import type { Size } from '../types/geometry';
import type { SceneModel } from '../types/space';
import { caveShapes } from './caveShapes';
import { cavePicture, emptyPicture, floorPicture } from './floorPicture';
import { insideVehicle } from './insideVehicle';
import { flatLand, readLand } from './land';
import { roomShapes } from './roomShapes';

/** The ground of a floor, and what stands on it. */
export function floorShapes(
  floor: FloorIn3D,
  plan: Size,
  pixelsPerMetre: number,
): Pick<SceneModel, 'land' | 'shapes'> {
  if (floor.shape === FloorShape.Cave) {
    const land = readLand({ ...floor, metresPerPixel: 1 / pixelsPerMetre }, plan, CAVE_SCALE);
    return { land, shapes: caveShapes(floor, land) };
  }
  const land = flatLand(plan, pixelsPerMetre);
  const shapes =
    floor.shape === FloorShape.Vehicle ? insideVehicle(floor, land) : roomShapes(floor, land);
  return { land, shapes };
}

function surfaceOf(floor: FloorIn3D, plan: Size, pixelsPerMetre: number) {
  switch (floor.shape) {
    case FloorShape.Rooms:
      return floorPicture(floor, plan, pixelsPerMetre);
    case FloorShape.Cave:
      return cavePicture(floor, plan, pixelsPerMetre);
    case FloorShape.Vehicle:
      return emptyPicture();
  }
}

/** What a floor of a building, cave or vehicle looks like in 3D. */
export const floorModel = (floor: FloorIn3D, plan: Size, pixelsPerMetre: number): SceneModel => ({
  ...floorShapes(floor, plan, pixelsPerMetre),
  surface: surfaceOf(floor, plan, pixelsPerMetre),
  trees: new Float32Array(),
  hasHaze: false,
});
