import type { Placement, ShapeData } from '../data/editsSchema';
import type { Stairs } from '../data/interiorSchema';
import type { RoomWall } from '../data/roomsSchema';
import type { Marker, Place } from '../data/schema';
import type {
  TerrainBurnable,
  TerrainHouse,
  TerrainLoot,
  TerrainMouth,
  TerrainRail,
  TerrainRope,
  TerrainThing,
  TerrainTreeKind,
  TerrainVehicle,
} from '../data/terrainSchema';
import type { EditLayer } from '../enums/EditLayer';
import type { Point } from './geometry';

/** Parts of the site's files, as they are written there. */
export interface MapParts {
  markers: Marker[];
  /** Metres, by the ids of markers. */
  markerHeights: [id: string, height: number][];
  names: Place[];
  stairs: Stairs[];
  houses: TerrainHouse[];
  burnable: TerrainBurnable[];
  /** Cave mouths as they were exported, and those that were put somewhere by hand. */
  caves: Point[];
  mouths: TerrainMouth[];
  rails: TerrainRail[];
  vehicles: TerrainVehicle[];
  things: TerrainThing[];
  walls: RoomWall[];
  trees: TerrainTreeKind[];
  loot: TerrainLoot[];
  ropes: TerrainRope[];
}

/** Something in the site's files that can be moved, removed or copied. */
export interface EditItem {
  layer: EditLayer;
  /** Names it among those of its layer and floor. Stays the same when the files are exported again. */
  key: string;
  /** As it was exported. */
  placement: Placement;
  name?: string;
  /** What it is, for a marker. */
  marker?: Marker;
  /** Items of a layer with the same look are copies of one shape. */
  look: string;
  /** What it is in the files when it stands there. The exported `placement` gives back exactly what was exported. */
  at: (placement: Placement, key: string) => Partial<MapParts>;
}

/** Make items of what was never exported. */
export interface ItemMakers {
  marker: (marker: Marker) => EditItem;
  shape: (key: string, shape: ShapeData, name: string | undefined) => EditItem;
}

/** An item where the edits put it. */
export interface PlacedItem {
  /** Unlike `key`, not used twice on a map or floor. */
  id: string;
  /** For a copy: the one that it was made from. */
  item: EditItem;
  key: string;
  placement: Placement;
  isEdited: boolean;
}
