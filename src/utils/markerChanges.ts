import type { MarkerChange } from '../data/editsSchema';
import { markerDataSchema, markerSchema, type Marker } from '../data/schema';

/** What differs between two versions of a marker. Undefined when nothing does. */
export function changeBetween(before: Marker, after: Marker): MarkerChange | undefined {
  const [old, now] = [before, after].map(
    (marker) =>
      new Map(
        Object.entries(markerDataSchema.parse(marker)).filter(([, value]) => value !== undefined),
      ),
  );
  const set = [...(now ?? [])].filter(
    ([field, value]) => JSON.stringify(old?.get(field)) !== JSON.stringify(value),
  );
  const unset = [...(old?.keys() ?? [])].filter((field) => !now?.has(field));
  if (set.length === 0 && unset.length === 0) return undefined;
  return {
    ...(set.length > 0 && { set: Object.fromEntries(set) }),
    ...(unset.length > 0 && { unset }),
  };
}

/** The marker with the change. What the change does not name stays as it was exported. */
export function withMarkerChange(marker: Marker, change: MarkerChange | undefined): Marker {
  if (!change) return marker;
  const gone = new Set(change.unset);
  const kept = Object.fromEntries(Object.entries(marker).filter(([field]) => !gone.has(field)));
  // Checked, as a change can be older than the format of the markers.
  return markerSchema.parse({ ...kept, ...change.set });
}

/** What is wrong with the data of a marker. Empty when it fits. */
export function markerProblems(marker: unknown): string[] {
  const result = markerSchema.safeParse(marker);
  if (result.success) return [];
  return result.error.issues.map(({ path, message }) =>
    path.length > 0 ? `${path.join('.')}: ${message}` : message,
  );
}
