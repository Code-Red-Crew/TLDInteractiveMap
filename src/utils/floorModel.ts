import { CAVE_SCALE } from '../constants/terrain';
import type { FloorIn3D, RoomWall } from '../data/roomsSchema';
import type { TerrainModel, TerrainThing } from '../data/terrainSchema';
import { FloorShape } from '../enums/FloorShape';
import type { Size } from '../types/geometry';
import type { SceneModel } from '../types/space';
import { caveShapes } from './caveShapes';
import { cavePicture, emptyPicture, floorPicture } from './floorPicture';
import { insideVehicle } from './insideVehicle';
import { flatLand, readLand } from './land';
import { roomShapes } from './roomShapes';
import { ShapeMesh } from './shapeMesh';
import { addThing } from './thingShapes';
import { wallCode } from './wallCode';

function realShapes(
  { things = [], walls = [] }: { things?: readonly TerrainThing[]; walls?: readonly RoomWall[] },
  models: readonly TerrainModel[],
) {
  const mesh = new ShapeMesh();
  for (const thing of things) addThing(mesh, thing, models);
  for (const wall of walls) addThing(mesh, wall, models, wallCode(wall));
  return mesh.data();
}

/** The ground of a floor, and what stands on it. */
export function floorShapes(
  floor: FloorIn3D,
  plan: Size,
  pixelsPerMetre: number,
  models: readonly TerrainModel[] = [],
): Pick<SceneModel, 'land' | 'shapes'> {
  if (floor.shape === FloorShape.Cave) {
    const land = readLand({ ...floor, metresPerPixel: 1 / pixelsPerMetre }, plan, CAVE_SCALE);
    const { things } = floor;
    return {
      land,
      shapes: () => (things ? realShapes(floor, models) : caveShapes(floor, land)),
    };
  }
  const height = floor.shape === FloorShape.Real ? floor.ground : undefined;
  const land = flatLand(plan, pixelsPerMetre, height);
  const shapes = () => {
    switch (floor.shape) {
      case FloorShape.Rooms:
        return roomShapes(floor, land);
      case FloorShape.Vehicle:
        return insideVehicle(floor, land);
      case FloorShape.Real:
        return realShapes(floor, models);
    }
  };
  return { land, shapes };
}

function surfaceOf(floor: FloorIn3D, plan: Size, pixelsPerMetre: number) {
  switch (floor.shape) {
    case FloorShape.Rooms:
      return floorPicture(floor, plan, pixelsPerMetre);
    case FloorShape.Cave:
      return cavePicture(floor, plan, pixelsPerMetre);
    case FloorShape.Vehicle:
    case FloorShape.Real:
      return emptyPicture();
  }
}

/** What a floor of a building, cave or vehicle looks like in 3D. */
export const floorModel = (
  floor: FloorIn3D,
  plan: Size,
  pixelsPerMetre: number,
  models?: readonly TerrainModel[],
): SceneModel => ({
  ...floorShapes(floor, plan, pixelsPerMetre, models),
  surface: surfaceOf(floor, plan, pixelsPerMetre),
  states: [],
  trees: [],
  hasHaze: false,
});
