import { ALL_MODES } from '../constants/modes';
import { MAX_IMPORT_BYTES } from '../constants/runs';
import { OLD_FOUND_MARKERS_KEY, PROGRESS_KEY } from '../constants/storage';
import {
  createRun,
  firstProgress,
  foundMarkersSchema,
  progressSchema,
  type Area,
  type FoundMarkers,
  type Progress,
  type Route,
  type Run,
} from '../data/progress';
import { ImportProblem } from '../enums/ImportProblem';
import type { Marker } from '../data/schema';
import type { Share } from '../data/share';
import { text } from '../text_resources';
import type { ModeFilter } from '../types/filters';
import type { GameSave } from '../types/gameSave';
import {
  withMarkersFound,
  withMarkerToggled,
  withoutBuilding,
  withoutRegion,
} from '../utils/foundMarkers';
import { ownAreas, ownRoutes } from '../utils/drawings';
import { downloadText } from '../utils/downloadText';
import {
  parseProgressFile,
  progressFileName,
  progressFileText,
  withImportedRuns,
} from '../utils/progressFile';
import { ownMarkers, withNote } from '../utils/ownMarkers';
import {
  activeRun,
  firstRun,
  isUnnamed,
  withoutRun,
  withRun,
  withRunChanged,
  withRunSelected,
} from '../utils/runs';
import { unusedName } from '../utils/unusedName';
import { withShare } from '../utils/withShare';
import { createStoredValue } from './createStoredValue';

/** Found markers saved before there were runs, if any. */
function readOldFoundMarkers(): FoundMarkers | undefined {
  try {
    const saved = window.localStorage.getItem(OLD_FOUND_MARKERS_KEY);
    return saved === null ? undefined : foundMarkersSchema.parse(JSON.parse(saved));
  } catch {
    return undefined;
  }
}

let hasOldMarkersToSave = false;

const stored = createStoredValue(PROGRESS_KEY, progressSchema, () => {
  const oldFound = readOldFoundMarkers();
  hasOldMarkersToSave = oldFound !== undefined;
  return firstProgress(firstRun(text.runs.firstName, oldFound));
});

// Remove the old data only once the new data is really saved.
if (hasOldMarkersToSave && stored.update((progress) => progress)) {
  window.localStorage.removeItem(OLD_FOUND_MARKERS_KEY);
}

function changeFound(change: (found: FoundMarkers) => FoundMarkers) {
  stored.update((progress) =>
    withRunChanged(progress, progress.activeRunId, ({ found }) => ({ found: change(found) })),
  );
}

const actions = {
  toggleFound(regionId: string, markerId: string) {
    changeFound((found) => withMarkerToggled(found, regionId, markerId));
  },
  markFound(regionId: string, markerIds: readonly string[]) {
    changeFound((found) => withMarkersFound(found, regionId, markerIds));
  },
  resetFound(regionId: string) {
    changeFound((found) => withoutRegion(found, regionId));
  },
  resetFoundInside(regionId: string, buildingId: string) {
    changeFound((found) => withoutBuilding(found, regionId, buildingId));
  },
  saveNote(regionId: string, markerId: string, note: string) {
    stored.update((progress) =>
      withRunChanged(progress, progress.activeRunId, ({ notes }) => ({
        notes: withNote(notes, regionId, markerId, note),
      })),
    );
  },
  saveOwnMarker(regionId: string, marker: Marker, shared: boolean) {
    stored.update((progress) => ownMarkers.save(progress, regionId, marker, shared));
  },
  deleteOwnMarker(regionId: string, markerId: string) {
    stored.update((progress) => ownMarkers.remove(progress, regionId, markerId));
  },
  saveRoute(regionId: string, route: Route, shared: boolean) {
    stored.update((progress) => ownRoutes.save(progress, regionId, route, shared));
  },
  deleteRoute(regionId: string, routeId: string) {
    stored.update((progress) => ownRoutes.remove(progress, regionId, routeId));
  },
  saveArea(regionId: string, area: Area, shared: boolean) {
    stored.update((progress) => ownAreas.save(progress, regionId, area, shared));
  },
  deleteArea(regionId: string, areaId: string) {
    stored.update((progress) => ownAreas.remove(progress, regionId, areaId));
  },
  addShare(share: Share, inAllRuns: boolean) {
    stored.update((progress) => withShare(progress, share, inAllRuns));
  },
  addRun(name: string, mode: ModeFilter) {
    stored.update((progress) => withRun(progress, createRun(name, mode)));
  },
  /** Makes a run for a save of the game, and returns its id. */
  addRunOfSave(name: string, { mode, seed }: Pick<GameSave, 'mode' | 'seed'>): string {
    const run = { ...createRun(name, mode ?? ALL_MODES), saveSeed: seed };
    stored.update((progress) => withRun(progress, run));
    return run.id;
  },
  /** Says that the run is for this save. One that the player did not name yet is called after it. */
  linkRun(runId: string, { name, mode, seed }: Pick<GameSave, 'name' | 'mode' | 'seed'>) {
    stored.update((progress) => {
      const names = new Set(progress.runs.map((run) => run.name));
      return withRunChanged(progress, runId, (run) => ({
        saveSeed: seed,
        ...(name &&
          isUnnamed(run) && {
            hasDefaultName: false,
            name: unusedName(name, names),
            mode: run.mode === ALL_MODES ? (mode ?? ALL_MODES) : run.mode,
          }),
      }));
    });
  },
  selectRun(runId: string) {
    stored.update((progress) => withRunSelected(progress, runId, text.explore.name));
  },
  changeRun(runId: string, changes: Partial<Pick<Run, 'name' | 'mode'>>) {
    stored.update((progress) =>
      withRunChanged(progress, runId, (run) => ({
        ...changes,
        hasDefaultName: isUnnamed(run) && (changes.name ?? run.name) === run.name,
      })),
    );
  },
  deleteRun(runId: string) {
    stored.update((progress) => withoutRun(progress, runId, firstRun(text.runs.firstName)));
  },
  exportRuns() {
    downloadText(progressFileName(new Date()), progressFileText(stored.get()));
  },
  /** Adds runs from elsewhere, next to those that are here. */
  addRuns(imported: Progress) {
    stored.update((progress) => withImportedRuns(progress, imported));
  },
  /** Adds the runs in the file and returns how many, or what is wrong with the file. */
  async importRuns(file: File): Promise<number | ImportProblem> {
    if (file.size > MAX_IMPORT_BYTES) return ImportProblem.TooLarge;
    const imported = parseProgressFile(await file.text());
    if (typeof imported === 'string') return imported;
    actions.addRuns(imported);
    return imported.runs.length;
  },
};

/** What the player has saved. The actions stay the same between renders. */
export function useProgress() {
  const progress = stored.useValue();
  return {
    progress,
    runs: progress.runs,
    run: activeRun(progress),
    isSaved: stored.useIsSaved(),
    ...actions,
  };
}
