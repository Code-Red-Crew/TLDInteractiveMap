import { ALL_MODES } from '../constants/modes';
import type { IndexedLoot } from '../data/searchIndex';
import type { ModeFilter } from '../types/filters';
import { chanceRange, type LootRow } from './lootChances';
import { isInMode } from './markers';
import { placedId, type PlacedMarker } from './placedMarkers';

/** The containers that a difficulty has, among these markers, and what the player's save says holds something. */
export function containersInMode(
  placed: readonly PlacedMarker[],
  mode: ModeFilter,
): PlacedMarker[] {
  return placed.filter(
    ({ marker, inside }) =>
      (marker.loot !== undefined || marker.holds !== undefined) &&
      isInMode(marker, mode) &&
      (inside === undefined || isInMode(inside.building, mode)),
  );
}

/** What a container can hold in this difficulty, each with its chance. Only what is in it when the save tells. */
export function possibleLoot(
  { marker }: PlacedMarker,
  loot: IndexedLoot,
  mode: ModeFilter,
): LootRow[] {
  if (marker.holds) return marker.holds.map((name) => ({ name, min: 100, max: 100 }));
  const items = marker.loot === undefined ? [] : (loot[marker.loot]?.items ?? []);
  const modes = mode === ALL_MODES ? marker.modes : [mode];
  return items
    .map(({ name, chance }) => ({ name, ...chanceRange(chance, modes) }))
    .filter(({ max }) => max > 0);
}

/** Those of the containers that can hold the item. */
export function containersWith(
  item: string,
  containers: readonly PlacedMarker[],
  loot: IndexedLoot,
  mode: ModeFilter,
): PlacedMarker[] {
  return containers.filter((container) =>
    possibleLoot(container, loot, mode).some(({ name }) => name === item),
  );
}

/** Ids of the containers, and of the buildings to look for them in. */
export function idsToHighlight(containers: readonly PlacedMarker[]): ReadonlySet<string> {
  return new Set(
    containers.flatMap((container) => [
      placedId(container),
      ...(container.inside ? [container.inside.building.id] : []),
    ]),
  );
}
