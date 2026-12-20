import * as z from 'zod';
import { ALL_MODES } from '../constants/modes';
import { MAX_RUN_NAME_LENGTH } from '../constants/runs';
import { PROGRESS_VERSION } from '../constants/storage';
import { SurvivalMode } from '../enums/SurvivalMode';
import type { ModeFilter } from '../types/filters';
import { createId } from '../utils/createId';

/** Ids of the found markers, by region id. */
export const foundMarkersSchema = z.record(z.string(), z.array(z.string()));

const runSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(MAX_RUN_NAME_LENGTH),
  mode: z.union([z.enum(SurvivalMode), z.literal(ALL_MODES)]),
  found: foundMarkersSchema,
});

/**
 * Everything a player has saved. If old data would no longer fit a change made here, raise
 * the version and convert it: players cannot get lost progress back.
 */
export const progressSchema = z
  .object({
    version: z.literal(PROGRESS_VERSION),
    activeRunId: z.string(),
    runs: z.array(runSchema).min(1),
  })
  .refine(({ runs }) => new Set(runs.map(({ id }) => id)).size === runs.length, 'repeated run id')
  .refine(({ runs, activeRunId }) => runs.some(({ id }) => id === activeRunId), 'no active run');

export type FoundMarkers = Readonly<z.infer<typeof foundMarkersSchema>>;
export type Run = Readonly<z.infer<typeof runSchema>>;
export type Progress = Readonly<z.infer<typeof progressSchema>>;

export function createRun(name: string, mode: ModeFilter, found: FoundMarkers = {}): Run {
  return { id: createId(), name, mode, found };
}

/** Progress with a single run. */
export function firstProgress(run: Run): Progress {
  return { version: PROGRESS_VERSION, activeRunId: run.id, runs: [run] };
}
