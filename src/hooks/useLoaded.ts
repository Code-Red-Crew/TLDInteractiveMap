import { useEffect, useState } from 'react';
import { LoadState } from '../enums/LoadState';

/** What `load` makes of a file, by its path. `load` must be the same function between renders. */
export function useLoaded<T>(src: string, load: (src: string) => Promise<T>) {
  const [result, setResult] = useState<{ src: string; loaded?: T }>();

  useEffect(() => {
    let isCurrent = true;
    load(src)
      .then((loaded) => {
        if (isCurrent) setResult({ src, loaded });
      })
      .catch((error: unknown) => {
        console.error(error);
        if (isCurrent) setResult({ src });
      });
    return () => {
      isCurrent = false;
    };
  }, [src, load]);

  if (result?.src !== src) return { loaded: undefined, state: LoadState.Loading };
  const { loaded } = result;
  return { loaded, state: loaded === undefined ? LoadState.Failed : LoadState.Ready };
}
