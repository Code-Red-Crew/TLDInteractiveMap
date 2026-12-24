import { text } from '../text_resources';
import type { SavedSpot } from '../types/gameSave';

/** The items, each once with its number. */
function listed(items: readonly string[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts].map(([name, count]) => text.save.itemCount(name, count));
}

/** What a save says about a marker, in words. */
export function saveText({ state, contents, items }: SavedSpot): string {
  if (items) return text.save.lies(listed(items));
  if (!contents) return text.save.states[state];
  const inside = listed(contents.items);
  return contents.isSearched ? text.save.searched(inside) : text.save.unsearched(inside);
}
