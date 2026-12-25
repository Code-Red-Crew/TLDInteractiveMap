import { useCallback, useMemo, useState } from 'react';
import type { IndexedInterior, IndexedLoot, SearchIndex } from '../data/searchIndex';
import { LoadState } from '../enums/LoadState';
import { nameOf } from '../text_resources';
import { translateSearchIndex } from '../utils/translateNames';

const noInteriors: readonly IndexedInterior[] = [];
const noLoot: IndexedLoot = {};

/** What the search looks through. It is loaded by the first search, not with the page. */
export function useSearchIndex() {
  const [index, setIndex] = useState<SearchIndex>();
  const [hasFailed, setHasFailed] = useState(false);

  // The browser loads it only once, however often this is called.
  const load = useCallback(() => {
    import('virtual:search-index').then(
      (module) => {
        setIndex(translateSearchIndex(module.default, nameOf));
        setHasFailed(false);
      },
      (error: unknown) => {
        console.error(error);
        setHasFailed(true);
      },
    );
  }, []);

  const listed = index?.interiors ?? noInteriors;
  const interiors = useMemo(() => new Map(listed.map((one) => [one.id, one])), [listed]);
  const missing = hasFailed ? LoadState.Failed : LoadState.Loading;
  const loot = index?.loot ?? noLoot;
  return { index, interiors, loot, state: index ? LoadState.Ready : missing, load };
}
