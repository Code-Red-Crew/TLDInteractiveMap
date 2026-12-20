import { useCallback, useState } from 'react';
import { toggled } from '../utils/toggled';

/** State for a group of items that can be switched on or off, one or several at a time. */
export function useToggleSet<T>(initial: Iterable<T>) {
  const [selected, setSelected] = useState<ReadonlySet<T>>(() => new Set(initial));
  const toggle = (items: readonly T[]) => setSelected((current) => toggled(current, items));
  const replace = (items: readonly T[]) => setSelected(new Set(items));
  /** Switches the item off. Stays the same between renders. */
  const remove = useCallback(
    (item: T) => setSelected((current) => new Set([...current].filter((other) => other !== item))),
    [],
  );

  return { selected, toggle, replace, remove };
}
