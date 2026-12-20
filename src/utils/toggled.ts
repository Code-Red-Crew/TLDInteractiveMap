/**
 * Returns a copy of the set with the items switched as one:
 * removed if all of them are present, otherwise all added.
 */
export function toggled<T>(set: ReadonlySet<T>, items: readonly T[]): ReadonlySet<T> {
  const next = new Set(set);
  const remove = items.every((item) => set.has(item));
  for (const item of items) {
    if (remove) next.delete(item);
    else next.add(item);
  }
  return next;
}
