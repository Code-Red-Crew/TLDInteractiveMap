import { useCallback, useEffect, useState } from 'react';
import { removeMap, savedMap, saveMap } from '../data/offlineMaps';
import type { RegionSummary } from '../data/regions';
import { OfflineState } from '../enums/OfflineState';

export interface OfflineMap {
  state: OfflineState;
  /** How much is saved, from 0 to 1, while saving. */
  part: number;
}

/**
 * Which maps are stored for use without internet, by region id, and functions to change that. Maps that changed
 * since they were saved, or that were interrupted, are brought up to date. Keep `regions` the same between renders.
 */
export function useOfflineMaps(regions: readonly RegionSummary[]) {
  const [maps, setMaps] = useState<ReadonlyMap<string, OfflineMap>>(new Map());

  const change = useCallback((region: RegionSummary, state: OfflineState, part = 0) => {
    setMaps((before) => new Map(before).set(region.id, { state, part }));
  }, []);

  const save = useCallback(
    async (region: RegionSummary) => {
      change(region, OfflineState.Saving);
      try {
        await saveMap(region, (part) => change(region, OfflineState.Saving, part));
        change(region, OfflineState.Saved);
      } catch (error) {
        console.error(error);
        change(region, OfflineState.Failed);
      }
    },
    [change],
  );

  const remove = useCallback(
    async (region: RegionSummary) => {
      await removeMap(region);
      change(region, OfflineState.NotSaved);
    },
    [change],
  );

  useEffect(() => {
    // Browsers without it, or that block it, cannot save maps. The list then stays empty.
    if (!('caches' in window)) return;
    const check = async (region: RegionSummary) => {
      const { isWanted, isComplete } = await savedMap(region);
      if (isWanted && !isComplete) await save(region);
      else change(region, isComplete ? OfflineState.Saved : OfflineState.NotSaved);
    };
    regions.forEach((region) => {
      check(region).catch((error: unknown) => console.error(error));
    });
  }, [regions, save, change]);

  return { maps, save, remove };
}
