import { ALL_MODES } from '../constants/modes';
import { EXPLORE_RUN_ID, OLD_FIRST_RUN_NAME } from '../constants/runs';
import { createRun, type FoundMarkers, type Progress, type Run } from '../data/progress';

export function activeRun({ runs, activeRunId }: Progress): Run {
  const run = runs.find(({ id }) => id === activeRunId);
  if (!run) throw new Error(`There is no run with the id "${activeRunId}"`);
  return run;
}

/** Adds the run and makes it the active one. */
export function withRun(progress: Progress, run: Run): Progress {
  return { ...progress, activeRunId: run.id, runs: [...progress.runs, run] };
}

/** Makes the run the active one. The one for looking around always starts with all difficulties. */
export function withRunSelected(progress: Progress, runId: string, exploreName: string): Progress {
  if (runId !== EXPLORE_RUN_ID) return { ...progress, activeRunId: runId };
  const isThere = progress.runs.some(({ id }) => id === EXPLORE_RUN_ID);
  return isThere
    ? {
        ...withRunChanged(progress, EXPLORE_RUN_ID, () => ({ mode: ALL_MODES })),
        activeRunId: EXPLORE_RUN_ID,
      }
    : withRun(progress, { ...createRun(exploreName, ALL_MODES), id: EXPLORE_RUN_ID });
}

/** Whether the player has not named the run: then it can take the name of their save. */
export const isUnnamed = ({ name, hasDefaultName }: Pick<Run, 'name' | 'hasDefaultName'>) =>
  hasDefaultName ?? name === OLD_FIRST_RUN_NAME;

/** The run that a player starts with. */
export const firstRun = (name: string, found?: FoundMarkers): Run => ({
  ...createRun(name, ALL_MODES, found),
  hasDefaultName: true,
});

export const isExploreRun = ({ id }: Pick<Run, 'id'>) => id === EXPLORE_RUN_ID;

export function withRunChanged(
  progress: Progress,
  runId: string,
  change: (run: Run) => Partial<Omit<Run, 'id'>>,
): Progress {
  return {
    ...progress,
    runs: progress.runs.map((run) => (run.id === runId ? { ...run, ...change(run) } : run)),
  };
}

/** Removes the run. If it was active, the first one left becomes so. After the only one comes `replacement`. */
export function withoutRun(progress: Progress, runId: string, replacement: Run): Progress {
  const runs = progress.runs.filter(({ id }) => id !== runId);
  const [first = replacement] = runs;
  return {
    ...progress,
    runs: runs.length > 0 ? runs : [first],
    activeRunId: runId === progress.activeRunId ? first.id : progress.activeRunId,
  };
}
