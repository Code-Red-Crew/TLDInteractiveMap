import { SpotState } from '../enums/SpotState';
import type { GameSave, SavedRegion, SavedSpots } from '../types/gameSave';
import { indoorId } from './interiors';

/** Whether the game wrote `later` after `earlier`, in the same run. */
export function isLaterInRun(
  earlier: Pick<GameSave, 'seed' | 'savedAt'>,
  later: Pick<GameSave, 'seed' | 'savedAt'>,
): boolean {
  if (later.seed === undefined || later.seed !== earlier.seed) return false;
  return !!earlier.savedAt && !!later.savedAt && later.savedAt > earlier.savedAt;
}

const goneSince = (before: SavedSpots, now: SavedSpots) =>
  [...now].flatMap(([id, { state }]) =>
    state === SpotState.Gone && before.get(id)?.state === SpotState.Here ? [id] : [],
  );

/** Ids of the markers whose things were there before and are not any more: the player took them or used them up. */
export function takenThings(before: SavedRegion, now: SavedRegion): string[] {
  return [
    ...goneSince(before.spots, now.spots),
    ...[...now.indoors].flatMap(([building, spots]) =>
      goneSince(before.indoors.get(building) ?? new Map(), spots).map((id) =>
        indoorId(building, id),
      ),
    ),
  ];
}
