export interface PausableQueue<T> {
  /** Goes on with the items that are left, those with the lowest rank first. */
  resume: (rank: (item: T) => number) => void;
  /** Starts no further items. The one that is being done is finished. */
  pause: () => void;
}

/** Does something with each item, one after another. Starts paused. `run` handles its own errors. */
export function createPausableQueue<T>(
  items: readonly T[],
  run: (item: T) => Promise<void>,
): PausableQueue<T> {
  let left = [...items];
  let isPaused = true;
  let isRunning = false;

  const work = async () => {
    if (isRunning) return;
    isRunning = true;
    while (!isPaused) {
      const next = left.shift();
      if (next === undefined) break;
      await run(next);
    }
    isRunning = false;
  };

  return {
    resume: (rank) => {
      left = left.toSorted((a, b) => rank(a) - rank(b));
      isPaused = false;
      void work();
    },
    pause: () => {
      isPaused = true;
    },
  };
}
