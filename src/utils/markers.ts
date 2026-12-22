import { MARKER_TYPES, TYPE_GROUPS } from '../constants/markers';
import { ALL_MODES } from '../constants/modes';
import type { Marker } from '../data/schema';
import type { MarkerGroup } from '../enums/MarkerGroup';
import type { MarkerType } from '../enums/MarkerType';
import type { ModeFilter } from '../types/filters';

export function typesInGroup(group: MarkerGroup): MarkerType[] {
  return MARKER_TYPES.filter((type) => TYPE_GROUPS[type] === group);
}

/** Types of the group that at least one of the markers has, in enum order. */
export function typesInGroupWithMarkers(
  group: MarkerGroup,
  markers: readonly Marker[],
): MarkerType[] {
  const present = new Set(markers.map(({ type }) => type));
  return typesInGroup(group).filter((type) => present.has(type));
}

/** Markers that exist in the given mode. A marker without `modes` exists in all of them. */
export function markersInMode(markers: readonly Marker[], mode: ModeFilter): Marker[] {
  return markers.filter(
    (marker) => mode === ALL_MODES || !marker.modes || marker.modes.includes(mode),
  );
}

/** Whether a run can be without the marker: the game picks its spot, or rolls a chance for it. */
export function mayBeMissing({ random, chance }: Marker): boolean {
  return random !== undefined || chance !== undefined;
}

export function markersOfTypes(
  markers: readonly Marker[],
  types: ReadonlySet<MarkerType>,
): Marker[] {
  return markers.filter((marker) => types.has(marker.type));
}
