import { SURVIVAL_MODES } from '../constants/modes';
import type { SurvivalMode } from '../enums/SurvivalMode';
import { regionSchema, type Marker, type Region } from './schema';

export interface MarkerDraft extends Omit<Marker, 'modes'> {
  modes: ReadonlySet<SurvivalMode>;
}

/** The marker as it belongs in a region file, without fields that only state the default. */
export function draftToMarker({ id, type, name, description, modes, x, y }: MarkerDraft): Marker {
  const isInAllModes = modes.size === SURVIVAL_MODES.length;
  return {
    id,
    type,
    name: name.trim(),
    ...(description?.trim() && { description: description.trim() }),
    ...(!isInAllModes && { modes: SURVIVAL_MODES.filter((mode) => modes.has(mode)) }),
    x,
    y,
  };
}

/** Problems the region file would have with the marker added. Empty when it is valid. */
export function markerProblems(region: Region, marker: Marker): string[] {
  const result = regionSchema.safeParse({ ...region, markers: [...region.markers, marker] });
  if (result.success) return [];
  return result.error.issues.map(({ path, message }) => {
    const field = path[2];
    return field === undefined ? message : `${String(field)}: ${message}`;
  });
}
