import { useEffect, useState } from 'react';
import type { Interior } from '../data/interiorSchema';
import { readRegionData, type RegionSummary } from '../data/regions';
import type { Marker } from '../data/schema';
import { LoadState } from '../enums/LoadState';
import { fetchFile } from '../utils/fetchFile';

interface LoadedRegion {
  markers: readonly Marker[];
  interiors: ReadonlyMap<string, Interior>;
}

const nothingYet: LoadedRegion = { markers: [], interiors: new Map() };

/** The markers and interiors of the open region. Those of regions opened before are kept. */
export function useRegionData(region: RegionSummary | undefined) {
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
      .then(({ region: { markers }, interiors }) => {
        const added = { markers, interiors: new Map(interiors.map((one) => [one.id, one])) };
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

  const missing = failedSrc === src ? LoadState.Failed : LoadState.Loading;
  return { ...(data ?? nothingYet), state: data ? LoadState.Ready : missing };
}
