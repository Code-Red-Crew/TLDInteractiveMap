import { useState } from 'react';
import { toggled } from '../utils/toggled';

/** State for a group of items that can be switched on or off, one or several at a time. */
export function useToggleSet<T>(initial: Iterable<T>) {
  const [selected, setSelected] = useState<ReadonlySet<T>>(() => new Set(initial));
  const toggle = (items: readonly T[]) => setSelected((current) => toggled(current, items));

  return { selected, toggle };
}
