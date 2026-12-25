import * as z from 'zod';
import { MAX_DRAWING_NAME_LENGTH } from '../constants/drawings';
import { ALL_MODES } from '../constants/modes';
import {
  MAX_MARKER_NAME_LENGTH,
  MAX_NOTE_LENGTH,
  OWN_MARKER_PREFIX,
} from '../constants/ownMarkers';
import { MAX_ROUTE_POINTS, MIN_ROUTE_POINTS } from '../constants/routes';
import { MAX_RUN_NAME_LENGTH } from '../constants/runs';
import { PROGRESS_VERSION } from '../constants/storage';
import { MarkerType } from '../enums/MarkerType';
import { DrawingColor } from '../enums/DrawingColor';
import { SurvivalMode } from '../enums/SurvivalMode';
import type { ModeFilter } from '../types/filters';
import { createId } from '../utils/createId';

/** Ids of the found markers, by region id. */
export const foundMarkersSchema = z.record(z.string(), z.array(z.string()));

/** Notes on markers, by region id and then marker id. */
const notesSchema = z.record(
  z.string(),
  z.record(z.string(), z.string().min(1).max(MAX_NOTE_LENGTH)),
);

/** A marker the player added. It can be used wherever a map marker can. */
export const ownMarkerSchema = z.object({
  id: z.string().startsWith(OWN_MARKER_PREFIX),
  type: z.enum(MarkerType),
  name: z.string().min(1).max(MAX_MARKER_NAME_LENGTH),
  description: z.string().min(1).max(MAX_NOTE_LENGTH).optional(),
  x: z.number(),
  y: z.number(),
});

/** A route the player drew. */
export const routeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(MAX_DRAWING_NAME_LENGTH),
  color: z.enum(DrawingColor),
  points: z
    .array(z.object({ x: z.number(), y: z.number() }))
    .min(MIN_ROUTE_POINTS)
    .max(MAX_ROUTE_POINTS),
});

/** A circle the player marked. */
export const areaSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(MAX_DRAWING_NAME_LENGTH),
  color: z.enum(DrawingColor),
  x: z.number(),
  y: z.number(),
  radius: z.number().positive(),
});

// All of these are grouped by region id.
const ownMarkersSchema = z.record(z.string(), z.array(ownMarkerSchema));
const routesSchema = z.record(z.string(), z.array(routeSchema));
const areasSchema = z.record(z.string(), z.array(areaSchema));

// Fields with a default were added later, and are missing in older data.
const runFields = {
  id: z.string().min(1),
  name: z.string().min(1).max(MAX_RUN_NAME_LENGTH),
  /** The player did not name it yet. Left out in runs from before the site had other languages. */
  hasDefaultName: z.boolean().optional(),
  mode: z.union([z.enum(SurvivalMode), z.literal(ALL_MODES)]),
  found: foundMarkersSchema,
  notes: notesSchema.default({}),
  ownMarkers: ownMarkersSchema.default({}),
  routes: routesSchema.default({}),
  areas: areasSchema.default({}),
  /** `seed` of the game's save that the run is for. Undefined when no save was opened in it. */
  saveSeed: z.number().optional(),
};

export type FoundMarkers = Readonly<z.infer<typeof foundMarkersSchema>>;
export type Notes = Readonly<z.infer<typeof notesSchema>>;
export type OwnMarkers = Readonly<z.infer<typeof ownMarkersSchema>>;
export type Routes = Readonly<z.infer<typeof routesSchema>>;
export type Route = z.infer<typeof routeSchema>;
export type Areas = Readonly<z.infer<typeof areasSchema>>;
export type Area = z.infer<typeof areaSchema>;
/** What routes and areas have in common. */
export type Drawing = Pick<Route & Area, 'id' | 'name' | 'color'>;
export type Run = Readonly<z.infer<z.ZodObject<typeof runFields>>>;

export interface Progress {
  readonly version: typeof PROGRESS_VERSION;
  readonly activeRunId: string;
  readonly runs: readonly Run[];
  /** Own markers that are shown in every run. */
  readonly sharedMarkers: OwnMarkers;
  /** Routes that are shown in every run. */
  readonly sharedRoutes: Routes;
  /** Areas that are shown in every run. */
  readonly sharedAreas: Areas;
}

/**
 * Everything a player has saved. If old data would no longer fit a change made here, raise
 * the version and convert it: players cannot get lost progress back.
 *
 * The objects are "loose": they keep fields they do not know. Otherwise a tab that still
 * runs an older version of the site would delete what a newer one has saved.
 */
export const progressSchema: z.ZodType<Progress> = z
  .looseObject({
    version: z.literal(PROGRESS_VERSION),
    activeRunId: z.string(),
    runs: z.array(z.looseObject(runFields)).min(1),
    sharedMarkers: ownMarkersSchema.default({}),
    sharedRoutes: routesSchema.default({}),
    sharedAreas: areasSchema.default({}),
  })
  .refine(({ runs }) => new Set(runs.map(({ id }) => id)).size === runs.length, 'repeated run id')
  .refine(({ runs, activeRunId }) => runs.some(({ id }) => id === activeRunId), 'no active run');

export function createRun(name: string, mode: ModeFilter, found: FoundMarkers = {}): Run {
  return { id: createId(), name, mode, found, notes: {}, ownMarkers: {}, routes: {}, areas: {} };
}

/** Progress with a single run. */
export function firstProgress(run: Run): Progress {
  return {
    version: PROGRESS_VERSION,
    activeRunId: run.id,
    runs: [run],
    sharedMarkers: {},
    sharedRoutes: {},
    sharedAreas: {},
  };
}
