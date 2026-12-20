import { useState } from 'react';
import { toggled } from '../utils/toggled';

/** State for a group of items that can each be switched on or off. */
export function useToggleSet<T>(initial: Iterable<T>) {
  const [selected, setSelected] = useState<ReadonlySet<T>>(() => new Set(initial));
  const toggle = (item: T) => setSelected((current) => toggled(current, item));

  return { selected, toggle };
}
