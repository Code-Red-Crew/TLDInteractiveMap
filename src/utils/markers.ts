import { SPECIAL_ITEMS_EXPANSION } from '../constants/expansions';
import { MARKER_TYPES, TYPE_GROUPS } from '../constants/markers';
import { ALL_MODES } from '../constants/modes';
import type { Marker } from '../data/schema';
import type { MarkerGroup } from '../enums/MarkerGroup';
import type { MarkerType } from '../enums/MarkerType';
import type { ModeFilter } from '../types/filters';
import type { OwnedExpansions } from './ownedExpansions';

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

/** Whether exactly these types are shown, among the listed ones. */
export const showsExactly = (
  types: readonly MarkerType[],
  visible: ReadonlySet<MarkerType>,
  listed: readonly MarkerType[],
) => listed.every((type) => visible.has(type) === types.includes(type));

/** Whether the marker exists in the given mode. One without `modes` exists in all of them. */
export const isInMode = ({ modes }: Pick<Marker, 'modes'>, mode: ModeFilter) =>
  mode === ALL_MODES || !modes || modes.includes(mode);

export function markersInMode(markers: readonly Marker[], mode: ModeFilter): Marker[] {
  return markers.filter((marker) => isInMode(marker, mode));
}

/** Whether the player's game has the marker: some are only there with an expansion. */
export const isInGame = ({ expansion }: Pick<Marker, 'expansion'>, owned: OwnedExpansions) =>
  !expansion || owned.has(expansion);

/** The markers, each called after what the player's game has there. */
export const namedForGame = <T extends Pick<Marker, 'name' | 'expansionName'>>(
  markers: readonly T[],
  owned: OwnedExpansions,
): T[] =>
  markers.map((marker) =>
    marker.expansionName && owned.has(SPECIAL_ITEMS_EXPANSION)
      ? { ...marker, name: marker.expansionName }
      : marker,
  );

/** Whether a run can be without the marker: the game picks its spot, or rolls a chance for it. */
export function mayBeMissing({ random, chance }: Pick<Marker, 'random' | 'chance'>): boolean {
  return random !== undefined || chance !== undefined;
}

/** The text of a spot where the game puts some of several items: "1 of: Cloth, Newsprint." */
const oneOfSeveral = /^\d+(-\d+)? of: [^.]+, /;

/** Whether what the player finds there differs between runs: a container, or a spot for one of several items. */
export const hasRandomLoot = ({ loot, description }: Pick<Marker, 'loot' | 'description'>) =>
  loot !== undefined || oneOfSeveral.test(description ?? '');

export function markersOfTypes(
  markers: readonly Marker[],
  types: ReadonlySet<MarkerType>,
): Marker[] {
  return markers.filter((marker) => types.has(marker.type));
}
