import type { ModeFilter } from '../types/filters';
import { havePlanInCommon } from './interiors';
import { isInMode } from './markers';
import { placedId, type PlacedMarker } from './placedMarkers';

/**
 * The marker and the others of its random group, on the map and inside buildings, that the difficulty has. Empty
 * when the marker has no group.
 *
 * A spot often holds several things, such as a rifle with its ammunition. Where others have the marker's own name,
 * only those are given: they are the places where the same thing can be.
 */
export function randomGroupOf(
  markerId: string,
  placed: readonly PlacedMarker[],
  mode: ModeFilter,
): PlacedMarker[] {
  const origin = placed.find((one) => placedId(one) === markerId);
  const group = origin?.marker.random?.group;
  if (!origin || group === undefined) return [];
  const own = origin.inside?.building;
  const members = placed.filter(({ marker, inside }) => {
    if (marker.random?.group !== group || !isInMode(marker, mode)) return false;
    // Buildings that share a plan each have a group of their own.
    const isOtherCopy =
      own && inside && havePlanInCommon(own, inside.building) && own.id !== inside.building.id;
    return !isOtherCopy;
  });
  const alike = members.filter(({ marker }) => marker.name === origin.marker.name);
  return alike.length > 1 ? alike : members;
}
