import type { Progress, Run } from '../data/progress';

export function activeRun({ runs, activeRunId }: Progress): Run {
  const run = runs.find(({ id }) => id === activeRunId);
  if (!run) throw new Error(`There is no run with the id "${activeRunId}"`);
  return run;
}

/** Adds the run and makes it the active one. */
export function withRun(progress: Progress, run: Run): Progress {
  return { ...progress, activeRunId: run.id, runs: [...progress.runs, run] };
}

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

/** Removes the run, unless it is the only one. If it was active, the first one left becomes so. */
export function withoutRun(progress: Progress, runId: string): Progress {
  const runs = progress.runs.filter(({ id }) => id !== runId);
  const [first] = runs;
  if (!first) return progress;
  return {
    ...progress,
    runs,
    activeRunId: runId === progress.activeRunId ? first.id : progress.activeRunId,
  };
}
