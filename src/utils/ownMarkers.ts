import { OWN_MARKER_PREFIX } from '../constants/ownMarkers';
import type { Notes, Progress } from '../data/progress';
import type { Marker, Region } from '../data/schema';
import { createId } from './createId';
import { createOwnList } from './ownList';

export function createOwnMarkerId(): string {
  return OWN_MARKER_PREFIX + createId();
}

export function isOwnMarker({ id }: Marker): boolean {
  return id.startsWith(OWN_MARKER_PREFIX);
}

export const ownMarkers = createOwnList<Marker>({
  shared: ({ sharedMarkers }) => sharedMarkers,
  ofRun: ({ ownMarkers }) => ownMarkers,
  changeShared: (sharedMarkers) => ({ sharedMarkers }),
  changeRun: (ownMarkers) => ({ ownMarkers }),
});

/** The region together with the own markers of the active run and those of all runs. */
export function withOwnMarkers(region: Region, progress: Progress): Region {
  return { ...region, markers: [...region.markers, ...ownMarkers.inRegion(progress, region.id)] };
}

/** Sets the note of a marker. An empty note removes it. */
export function withNote(notes: Notes, regionId: string, markerId: string, note: string): Notes {
  const others = Object.entries(notes[regionId] ?? {}).filter(([id]) => id !== markerId);
  const text = note.trim();
  return {
    ...notes,
    [regionId]: Object.fromEntries(text ? [...others, [markerId, text]] : others),
  };
}
