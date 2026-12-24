import { useEffect, useMemo, useState } from 'react';
import type { Interior } from '../data/interiorSchema';
import type { LootLists } from '../data/lootSchema';
import { readRegionData, type RegionSummary } from '../data/regions';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker, Place } from '../data/schema';
import { LoadState } from '../enums/LoadState';
import { fetchFile } from '../utils/fetchFile';
import { namedForGame } from '../utils/markers';

interface LoadedRegion {
  markers: readonly Marker[];
  places: readonly Place[];
  interiors: ReadonlyMap<string, Interior>;
  loot: LootLists;
  saveLinks?: SaveLinks;
}

const nothingYet: LoadedRegion = { markers: [], places: [], interiors: new Map(), loot: {} };

/** The markers, place names, interiors and loot of the open region. Those of regions opened before are kept. */
export function useRegionData(region: RegionSummary | undefined, hasExpansion: boolean) {
  const [loaded, setLoaded] = useState<ReadonlyMap<string, LoadedRegion>>(new Map());
  const [failedSrc, setFailedSrc] = useState<string>();
  const src = region?.dataSrc;
  const data = src === undefined ? undefined : loaded.get(src);
  const isLoaded = data !== undefined;

  useEffect(() => {
    if (src === undefined || isLoaded) return;
    let isCurrent = true;
    fetchFile(src)
      .then(readRegionData)
      .then(({ region: { markers, places }, interiors, loot, saveLinks }) => {
        const added = {
          markers,
          places,
          interiors: new Map(interiors.map((one) => [one.id, one])),
          loot,
          saveLinks,
        };
        setLoaded((before) => new Map(before).set(src, added));
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        console.error(error);
        setFailedSrc(src);
      });
    return () => {
      isCurrent = false;
    };
  }, [src, isLoaded]);

  const named = useMemo(() => {
    if (!data) return nothingYet;
    const interiors = [...data.interiors.values()].map((interior) => ({
      ...interior,
      floors: interior.floors.map((floor) => ({
        ...floor,
        markers: namedForGame(floor.markers, hasExpansion),
      })),
    }));
    return {
      ...data,
      markers: namedForGame(data.markers, hasExpansion),
      interiors: new Map(interiors.map((one) => [one.id, one])),
    };
  }, [data, hasExpansion]);

  const missing = failedSrc === src ? LoadState.Failed : LoadState.Loading;
  return { ...named, state: data ? LoadState.Ready : missing };
}
