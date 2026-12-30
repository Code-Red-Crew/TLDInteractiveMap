import type { LayerAbilities } from '../constants/workshop';
import type { Placement } from '../data/editsSchema';
import type { TerrainModel, TerrainOutline } from '../data/terrainSchema';
import type { EditLayer } from '../enums/EditLayer';
import type { WorkshopSurface } from '../enums/WorkshopSurface';
import type { EditItem, ItemMakers, MapParts } from './editItem';
import type { Size } from './geometry';
import type { Land } from './space';

/** Something in the workshop that can be chosen and moved. The scene knows no more of it than this. */
export interface WorkshopObject {
  id: string;
  /** Left out for the points of routes. */
  layer?: EditLayer;
  name: string;
  placement: Placement;
  abilities: LayerAbilities;
  isEdited: boolean;
  /** What it looks like when it stands there. */
  parts?: (placement: Placement) => Partial<MapParts>;
  /** The colour of a dot, for what has neither a shape nor a badge. */
  dot?: string;
  /** Only shown. */
  isFixed?: boolean;
}

/** A map or floor in the workshop, as it was exported. */
export interface Workplace {
  items: readonly EditItem[];
  make: ItemMakers;
  /** In the pixels that positions are measured in. */
  size: Size;
  land: Land;
  models: TerrainModel[];
  /** Where tracks need no supports: bridges. */
  decks?: readonly TerrainOutline[];
  /** What is there but cannot be edited. */
  background: () => Float32Array;
  /** Trees that have a spot only, as in `terrainSchema`. */
  plainTrees: readonly number[];
  surfaces: Readonly<Record<WorkshopSurface, TexImageSource>>;
  hasHaze: boolean;
}
