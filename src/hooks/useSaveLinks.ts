import { useEffect, useState } from 'react';
import { readSaveLinks } from '../data/regions';
import type { SaveLinks } from '../data/saveLinksSchema';
import { fetchFile } from '../utils/fetchFile';

/** What connects a region with a save of the game. Only loaded when it is needed, and then kept. */
export function useSaveLinks(src: string | undefined, isNeeded: boolean) {
  const [loaded, setLoaded] = useState<ReadonlyMap<string, SaveLinks>>(new Map());
  const [failedSrc, setFailedSrc] = useState<string>();
  const links = src === undefined ? undefined : loaded.get(src);
  const wanted = isNeeded && !links ? src : undefined;

  useEffect(() => {
    if (wanted === undefined) return;
    let isCurrent = true;
    fetchFile(wanted)
      .then(readSaveLinks)
      .then((added) => setLoaded((before) => new Map(before).set(wanted, added)))
      .catch((error: unknown) => {
        if (!isCurrent) return;
        console.error(error);
        setFailedSrc(wanted);
      });
    return () => {
      isCurrent = false;
    };
  }, [wanted]);

  return { links, hasFailed: wanted !== undefined && failedSrc === wanted };
}
