import { OWN_MARKER_PREFIX } from '../constants/ownMarkers';
import type { Notes, Progress } from '../data/progress';
import type { Marker, Region } from '../data/schema';
import { createId } from './createId';
import { itemsOfRegion, withItem, withoutItem } from './itemsByRegion';
import { activeRun, withRunChanged } from './runs';

export function createOwnMarkerId(): string {
  return OWN_MARKER_PREFIX + createId();
}

export function isOwnMarker({ id }: Marker): boolean {
  return id.startsWith(OWN_MARKER_PREFIX);
}

export function isSharedMarker(progress: Progress, regionId: string, markerId: string): boolean {
  return (progress.sharedMarkers[regionId] ?? []).some(({ id }) => id === markerId);
}

/** The region together with the own markers of the active run and those of all runs. */
export function withOwnMarkers(region: Region, progress: Progress): Region {
  const own = itemsOfRegion(progress.sharedMarkers, activeRun(progress).ownMarkers, region.id);
  return { ...region, markers: [...region.markers, ...own] };
}

/** Adds the own marker or replaces the one with its id, in the active run or in all runs. */
export function withOwnMarker(
  progress: Progress,
  regionId: string,
  marker: Marker,
  shared: boolean,
): Progress {
  const without = withoutOwnMarker(progress, regionId, marker.id);
  return shared
    ? { ...without, sharedMarkers: withItem(without.sharedMarkers, regionId, marker) }
    : withRunChanged(without, without.activeRunId, ({ ownMarkers }) => ({
        ownMarkers: withItem(ownMarkers, regionId, marker),
      }));
}

export function withoutOwnMarker(progress: Progress, regionId: string, markerId: string): Progress {
  return withRunChanged(
    { ...progress, sharedMarkers: withoutItem(progress.sharedMarkers, regionId, markerId) },
    progress.activeRunId,
    ({ ownMarkers }) => ({ ownMarkers: withoutItem(ownMarkers, regionId, markerId) }),
  );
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
