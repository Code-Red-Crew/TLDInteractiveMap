import type { Progress, Run } from '../data/progress';
import { itemsOfRegion, withItem, withoutItem, type ItemsByRegion } from './itemsByRegion';
import { activeRun, withRunChanged } from './runs';

/** Where one kind of thing that players add is kept, for a single run and for all runs. */
interface Place<T extends { id: string }> {
  shared: (progress: Progress) => ItemsByRegion<T>;
  ofRun: (run: Run) => ItemsByRegion<T>;
  changeShared: (items: ItemsByRegion<T>) => Partial<Progress>;
  changeRun: (items: ItemsByRegion<T>) => Partial<Run>;
}

/** Functions for one kind of thing that players add, such as routes. */
export function createOwnList<T extends { id: string }>(place: Place<T>) {
  const remove = (progress: Progress, regionId: string, itemId: string): Progress =>
    withRunChanged(
      {
        ...progress,
        ...place.changeShared(withoutItem(place.shared(progress), regionId, itemId)),
      },
      progress.activeRunId,
      (run) => place.changeRun(withoutItem(place.ofRun(run), regionId, itemId)),
    );

  return {
    /** Those of the active run and those of all runs. */
    inRegion: (progress: Progress, regionId: string): T[] =>
      itemsOfRegion(place.shared(progress), place.ofRun(activeRun(progress)), regionId),

    isShared: (progress: Progress, regionId: string, itemId: string): boolean =>
      (place.shared(progress)[regionId] ?? []).some(({ id }) => id === itemId),

    /** Adds the item or replaces the one with its id, in the active run or in all runs. */
    save: (progress: Progress, regionId: string, item: T, shared: boolean): Progress => {
      const without = remove(progress, regionId, item.id);
      return shared
        ? { ...without, ...place.changeShared(withItem(place.shared(without), regionId, item)) }
        : withRunChanged(without, without.activeRunId, (run) =>
            place.changeRun(withItem(place.ofRun(run), regionId, item)),
          );
    },

    remove,
  };
}
