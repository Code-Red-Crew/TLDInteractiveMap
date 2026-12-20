import {
  FOUND_STYLE,
  GROUP_COLORS,
  MARKER_STYLE,
  MARKER_TYPES,
  TYPE_GROUPS,
} from '../constants/markers';
import { ALL_MODES } from '../constants/modes';
import type { Marker } from '../data/schema';
import type { MarkerGroup } from '../enums/MarkerGroup';
import type { MarkerType } from '../enums/MarkerType';
import type { ModeFilter } from '../types/filters';

export function typesInGroup(group: MarkerGroup): MarkerType[] {
  return MARKER_TYPES.filter((type) => TYPE_GROUPS[type] === group);
}

/** How a marker of the type is drawn on the map. */
export function markerStyle(type: MarkerType, isFound = false) {
  return {
    ...MARKER_STYLE,
    fillColor: GROUP_COLORS[TYPE_GROUPS[type]],
    ...(isFound && FOUND_STYLE),
  };
}

/** Markers that exist in the given mode. A marker without `modes` exists in all of them. */
export function markersInMode(markers: readonly Marker[], mode: ModeFilter): Marker[] {
  return markers.filter(
    (marker) => mode === ALL_MODES || !marker.modes || marker.modes.includes(mode),
  );
}

export function markersOfTypes(
  markers: readonly Marker[],
  types: ReadonlySet<MarkerType>,
): Marker[] {
  return markers.filter((marker) => types.has(marker.type));
}
