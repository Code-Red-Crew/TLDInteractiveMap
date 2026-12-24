import { text } from '../text_resources';
import type { SavedSpot } from '../types/gameSave';

/** What a save says about a marker, in words. */
export function saveText(
  { state, contents }: SavedSpot,
  itemNames: Readonly<Record<string, string>>,
): string {
  if (!contents) return text.save.states[state];
  const counts = new Map<string, number>();
  for (const item of contents.items) {
    const name = itemNames[item] ?? item;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const items = [...counts].map(([name, count]) => text.save.itemCount(name, count));
  return contents.isSearched ? text.save.searched(items) : text.save.unsearched(items);
}
