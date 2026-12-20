import { expect, test } from 'vitest';
import { itemsOfRegion, mergedItems, withItem, withoutItem } from './itemsByRegion';

const a = { id: 'a', name: 'A' };
const b = { id: 'b', name: 'B' };

test('adds and removes an item without touching other regions', () => {
  const added = withItem({ valley: [b] }, 'lake', a);
  expect(added).toEqual({ valley: [b], lake: [a] });
  expect(withoutItem(added, 'lake', 'a')).toEqual({ valley: [b], lake: [] });
  expect(withoutItem({}, 'lake', 'a')).toEqual({ lake: [] });
});

test('lists shared items first, and each id once', () => {
  const older = { ...a, name: 'Older copy' };
  expect(itemsOfRegion({ lake: [a] }, { lake: [older, b] }, 'lake')).toEqual([a, b]);
  expect(itemsOfRegion({}, {}, 'lake')).toEqual([]);
});

test('merging adds only new items', () => {
  const merged = mergedItems({ lake: [a] }, { lake: [{ ...a, name: 'Other' }, b], valley: [b] });
  expect(merged).toEqual({ lake: [a, b], valley: [b] });
});
