interface Item {
  id: string;
}

/** Things the player added, by region id. */
export type ItemsByRegion<T extends Item> = Readonly<Record<string, T[]>>;

/** The shared items of a region and those of a run. */
export function itemsOfRegion<T extends Item>(
  shared: ItemsByRegion<T>,
  ofRun: ItemsByRegion<T>,
  regionId: string,
): T[] {
  const sharedItems = shared[regionId] ?? [];
  // After an import, a run can hold an older copy of an item that is now shared.
  const sharedIds = new Set(sharedItems.map(({ id }) => id));
  return [...sharedItems, ...(ofRun[regionId] ?? []).filter(({ id }) => !sharedIds.has(id))];
}

export function withItem<T extends Item>(
  items: ItemsByRegion<T>,
  regionId: string,
  item: T,
): ItemsByRegion<T> {
  return { ...items, [regionId]: [...(items[regionId] ?? []), item] };
}

export function withoutItem<T extends Item>(
  items: ItemsByRegion<T>,
  regionId: string,
  itemId: string,
): ItemsByRegion<T> {
  return { ...items, [regionId]: (items[regionId] ?? []).filter(({ id }) => id !== itemId) };
}

/** Adds the imported items, except those that are already there. */
export function mergedItems<T extends Item>(
  current: ItemsByRegion<T>,
  imported: ItemsByRegion<T>,
): ItemsByRegion<T> {
  const merged = { ...current };
  for (const [regionId, items] of Object.entries(imported)) {
    const existing = current[regionId] ?? [];
    const known = new Set(existing.map(({ id }) => id));
    merged[regionId] = [...existing, ...items.filter(({ id }) => !known.has(id))];
  }
  return merged;
}
