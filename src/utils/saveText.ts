import { SpotState } from '../enums/SpotState';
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

/** What a save says about a marker, in words. Undefined when it is only that the thing is there. */
export function saveText({ state, contents, items }: SavedSpot): string | undefined {
  if (items) return text.save.lies(listed(items));
  if (!contents) return state === SpotState.Here ? undefined : text.save.states[state];
  const inside = listed(contents.items);
  return contents.isSearched ? text.save.searched(inside) : text.save.unsearched(inside);
}
