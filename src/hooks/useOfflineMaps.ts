import { useSyncExternalStore } from 'react';
import { hasSavedMaps, removeMap, removeOldVersions, savedMap, saveMap } from '../data/offlineMaps';
import { canStoreSite, removeSite, storeSite } from '../data/offlineSite';
import type { RegionSummary } from '../data/regions';
import { OfflineState } from '../enums/OfflineState';

export interface OfflineMap {
  state: OfflineState;
  /** How much is saved, from 0 to 1, while saving. */
  part: number;
}

// Outside the components, so that saving goes on when the player opens another screen.
let maps: ReadonlyMap<string, OfflineMap> = new Map();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function change(changed: readonly RegionSummary[], state: OfflineState, part = 0) {
  maps = new Map([...maps, ...changed.map(({ id }) => [id, { state, part }] as const)]);
  listeners.forEach((listener) => listener());
}

/** Saves maps, and then the site that opens them. Until both are there, what was stored before keeps working. */
async function store(chosen: readonly RegionSummary[]) {
  change(chosen, OfflineState.Saving);
  const stored: RegionSummary[] = [];
  for (const region of chosen) {
    try {
      await saveMap(region, (part) => change([region], OfflineState.Saving, part));
      stored.push(region);
    } catch (error) {
      console.error(error);
      change([region], OfflineState.Failed);
    }
  }
  if (chosen.length > 0 && stored.length === 0) return;

  try {
    await storeSite();
    await Promise.all(stored.map(removeOldVersions));
    change(stored, OfflineState.Saved);
  } catch (error) {
    console.error(error);
    change(stored, OfflineState.Failed);
  }
}

const saveOfflineMap = (region: RegionSummary) => store([region]);

/** One after the other, so that the first ones can be used when the player leaves before the end. */
async function saveOfflineMaps(regions: readonly RegionSummary[]) {
  change(regions, OfflineState.Saving);
  for (const region of regions) await store([region]);
}

async function removeOfflineMap(region: RegionSummary) {
  await removeMap(region);
  if (!(await hasSavedMaps())) await removeSite();
  change([region], OfflineState.NotSaved);
}

/** Finds the saved maps. Those that changed since, or were interrupted, are brought up to date with the site. */
export async function updateOfflineMaps(regions: readonly RegionSummary[]) {
  if (!canStoreSite()) return;
  const found = await Promise.all(
    regions.map(async (region) => ({ region, ...(await savedMap(region)) })),
  );
  const regionsWhere = (matches: (one: (typeof found)[number]) => boolean) =>
    found.filter(matches).map(({ region }) => region);
  change(
    regionsWhere(({ isWanted }) => !isWanted),
    OfflineState.NotSaved,
  );
  change(
    regionsWhere(({ isComplete }) => isComplete),
    OfflineState.Saved,
  );
  if (found.some(({ isWanted }) => isWanted)) {
    await store(regionsWhere(({ isWanted, isComplete }) => isWanted && !isComplete));
  }
}

/** The maps by region id, and functions to save and remove them. Empty in browsers that cannot save maps. */
export const useOfflineMaps = () => ({
  maps: useSyncExternalStore(subscribe, () => maps),
  save: saveOfflineMap,
  saveAll: saveOfflineMaps,
  remove: removeOfflineMap,
});
