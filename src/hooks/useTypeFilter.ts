import { useCallback, useMemo } from 'react';
import { MARKER_TYPES } from '../constants/markers';
import type { Settings } from '../data/settings';
import type { MarkerType } from '../enums/MarkerType';
import { toggled } from '../utils/toggled';
import { useSettings } from './useSettings';

/** The marker types that the legend shows, outdoors or inside buildings. The choice is saved. */
export function useTypeFilter(where: keyof Settings['hiddenTypes']) {
  const { settings, changeSettings } = useSettings();
  const hidden = settings.hiddenTypes[where];
  const selected: ReadonlySet<MarkerType> = useMemo(
    () => new Set(MARKER_TYPES.filter((type) => !hidden.includes(type))),
    [hidden],
  );

  const change = useCallback(
    (next: (hidden: readonly MarkerType[]) => readonly MarkerType[]) =>
      changeSettings(({ hiddenTypes }) => ({
        hiddenTypes: { ...hiddenTypes, [where]: next(hiddenTypes[where]) },
      })),
    [changeSettings, where],
  );
  const replace = (types: readonly MarkerType[]) =>
    change(() => MARKER_TYPES.filter((type) => !types.includes(type)));
  const toggle = (types: readonly MarkerType[]) => replace([...toggled(selected, types)]);
  /** Hides the type. Stays the same between renders. */
  const remove = useCallback(
    (type: MarkerType) => change((before) => [...new Set([...before, type])]),
    [change],
  );

  return { selected, toggle, replace, remove };
}
