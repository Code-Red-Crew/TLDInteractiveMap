import type { Interior } from './interiorSchema';
import type { Marker, Region } from './schema';

/** What the search needs to know of a marker. */
export type IndexedMarker = Pick<Marker, 'id' | 'type' | 'name' | 'description' | 'interior'>;

export interface IndexedRegion extends Pick<Region, 'id' | 'name'> {
  markers: readonly IndexedMarker[];
}

export interface IndexedInterior extends Pick<Interior, 'id'> {
  floors: readonly { id: string; markers: readonly IndexedMarker[] }[];
}

/** All markers of all regions, without what only the open region needs. Made by `vite.regionData.ts`. */
export interface SearchIndex {
  regions: readonly IndexedRegion[];
  interiors: readonly IndexedInterior[];
}
