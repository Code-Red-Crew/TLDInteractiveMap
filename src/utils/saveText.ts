import { text } from '../text_resources';
import type { SavedSpot } from '../types/gameSave';

/** What players call the items, each once with its number. */
function listed(items: readonly string[], itemNames: Readonly<Record<string, string>>): string[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const name = itemNames[item] ?? item;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => text.save.itemCount(name, count));
}

/** What a save says about a marker, in words. */
export function saveText(
  { state, contents, items }: SavedSpot,
  itemNames: Readonly<Record<string, string>>,
): string {
  if (items) return text.save.lies(listed(items, itemNames));
  if (!contents) return text.save.states[state];
  const inside = listed(contents.items, itemNames);
  return contents.isSearched ? text.save.searched(inside) : text.save.unsearched(inside);
}
