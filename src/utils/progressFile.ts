import { MAX_RUN_NAME_LENGTH } from '../constants/runs';
import { PROGRESS_VERSION } from '../constants/storage';
import { progressSchema, type Progress } from '../data/progress';
import { ImportProblem } from '../enums/ImportProblem';
import { createId } from './createId';
import { mergedItems } from './itemsByRegion';

export function progressFileName(date: Date): string {
  return `tld-map-runs-${date.toISOString().slice(0, 10)}.json`;
}

export function progressFileText(progress: Progress): string {
  return JSON.stringify(progress, null, 2);
}

/** Reads the text of an exported file. Returns what is wrong with it if it cannot be used. */
export function parseProgressFile(fileText: string): Progress | ImportProblem {
  let data: unknown;
  try {
    data = JSON.parse(fileText);
  } catch {
    return ImportProblem.Damaged;
  }

  const result = progressSchema.safeParse(data);
  if (result.success) return result.data;
  return isNewer(data) ? ImportProblem.Newer : ImportProblem.Damaged;
}

function isNewer(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'version' in data &&
    typeof data.version === 'number' &&
    data.version > PROGRESS_VERSION
  );
}

/**
 * Adds the runs of an imported file as new runs, and what it shares between runs. What is already
 * there stays as it is.
 */
export function withImportedRuns(progress: Progress, imported: Progress): Progress {
  const names = new Set(progress.runs.map(({ name }) => name));
  const added = imported.runs.map((run) => {
    const name = unusedName(run.name, names);
    names.add(name);
    return { ...run, id: createId(), name };
  });
  return {
    ...progress,
    runs: [...progress.runs, ...added],
    sharedMarkers: mergedItems(progress.sharedMarkers, imported.sharedMarkers),
    sharedRoutes: mergedItems(progress.sharedRoutes, imported.sharedRoutes),
    sharedAreas: mergedItems(progress.sharedAreas, imported.sharedAreas),
  };
}

/** The name itself, or with the first free number: "Winter", "Winter (2)", "Winter (3)". */
function unusedName(name: string, used: ReadonlySet<string>): string {
  let candidate = name;
  for (let number = 2; used.has(candidate); number++) {
    const suffix = ` (${number})`;
    candidate = name.slice(0, MAX_RUN_NAME_LENGTH - suffix.length) + suffix;
  }
  return candidate;
}
