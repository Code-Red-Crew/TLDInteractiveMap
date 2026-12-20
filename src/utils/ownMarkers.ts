import { OWN_MARKER_PREFIX } from '../constants/ownMarkers';
import type { Notes, OwnMarkers, Progress } from '../data/progress';
import type { Marker, Region } from '../data/schema';
import { createId } from './createId';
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
  const shared = progress.sharedMarkers[region.id] ?? [];
  // After an import, a run can hold an older copy of a marker that is now shared.
  const ofRun = (activeRun(progress).ownMarkers[region.id] ?? []).filter(
    ({ id }) => !isSharedMarker(progress, region.id, id),
  );
  return { ...region, markers: [...region.markers, ...shared, ...ofRun] };
}

/** Adds the own marker or replaces the one with its id, in the active run or in all runs. */
export function withOwnMarker(
  progress: Progress,
  regionId: string,
  marker: Marker,
  shared: boolean,
): Progress {
  const add = (markers: OwnMarkers): OwnMarkers => ({
    ...markers,
    [regionId]: [...(markers[regionId] ?? []), marker],
  });
  const without = withoutOwnMarker(progress, regionId, marker.id);

  return shared
    ? { ...without, sharedMarkers: add(without.sharedMarkers) }
    : withRunChanged(without, without.activeRunId, ({ ownMarkers }) => ({
        ownMarkers: add(ownMarkers),
      }));
}

export function withoutOwnMarker(progress: Progress, regionId: string, markerId: string): Progress {
  const remove = (markers: OwnMarkers): OwnMarkers => ({
    ...markers,
    [regionId]: (markers[regionId] ?? []).filter(({ id }) => id !== markerId),
  });
  return withRunChanged(
    { ...progress, sharedMarkers: remove(progress.sharedMarkers) },
    progress.activeRunId,
    ({ ownMarkers }) => ({ ownMarkers: remove(ownMarkers) }),
  );
}

/** Adds the shared markers of an imported file, except those that are already there. */
export function mergedSharedMarkers(current: OwnMarkers, imported: OwnMarkers): OwnMarkers {
  const merged = { ...current };
  for (const [regionId, markers] of Object.entries(imported)) {
    const existing = current[regionId] ?? [];
    const known = new Set(existing.map(({ id }) => id));
    merged[regionId] = [...existing, ...markers.filter(({ id }) => !known.has(id))];
  }
  return merged;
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
