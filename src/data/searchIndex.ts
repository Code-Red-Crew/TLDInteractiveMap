import type { Interior } from './interiorSchema';
import type { LootList } from './lootSchema';
import type { Marker, Region } from './schema';

/** What the search needs to know of a marker. */
type ListedMarker = Pick<
  Marker,
  | 'id'
  | 'type'
  | 'name'
  | 'description'
  | 'facts'
  | 'interior'
  | 'loot'
  | 'modes'
  | 'expansion'
  | 'expansionName'
  | 'random'
  | 'chance'
>;

export interface IndexedMarker extends ListedMarker {
  /** Names of the items that are really there, each once, as the player's save says. Then `loot` does not matter. */
  holds?: readonly string[];
}

export interface IndexedRegion extends Pick<Region, 'id' | 'name' | 'places'> {
  markers: readonly IndexedMarker[];
}

export interface IndexedInterior extends Pick<Interior, 'id'> {
  floors: readonly { id: string; markers: readonly IndexedMarker[] }[];
}

/** What containers can hold by chance, by the id of the list. */
export type IndexedLoot = Readonly<Record<string, Pick<LootList, 'items'>>>;

/** All markers of all regions, without what only the open region needs. Made by `vite.regionData.ts`. */
export interface SearchIndex {
  regions: readonly IndexedRegion[];
  interiors: readonly IndexedInterior[];
  loot: IndexedLoot;
}
