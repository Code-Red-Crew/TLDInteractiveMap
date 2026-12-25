import { useCallback, useEffect, useMemo, useState } from 'react';
import { MAX_SAVE_BYTES, SAVE_CHECK_MILLISECONDS } from '../constants/gameSave';
import { KEPT_SAVE, keptSaveOf } from '../constants/storage';
import type { Interior } from '../data/interiorSchema';
import type { Run } from '../data/progress';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SaveProblem } from '../enums/SaveProblem';
import { text } from '../text_resources';
import type { GameSave, SavedRegion, SavedSpots } from '../types/gameSave';
import type { SaveSource } from '../types/saveSource';
import { useSaveLinks } from './useSaveLinks';
import { keptFiles } from '../utils/keptFile';
import { openGameSave, readSavedBuilding, readSavedScene } from '../utils/gameSave';
import { sameBytes } from '../utils/sameBytes';
import { savedLayouts, withSavedLayouts, type SavedLayouts } from '../utils/savedLayouts';
import { savedSpots } from '../utils/savedSpots';
import { isUnnamed } from '../utils/runs';
import { isLaterInRun, takenThings } from '../utils/takenThings';
import { scatteredPieces, withPieces } from '../utils/scatteredPieces';
import { unusedName } from '../utils/unusedName';

interface SaveReading {
  /** Undefined: the player was never in the region. */
  region?: SavedRegion;
  problem?: SaveProblem;
}

function readRegion(
  save: GameSave,
  markers: readonly Marker[],
  interiors: ReadonlyMap<string, Interior>,
  links: SaveLinks,
  layouts: SavedLayouts,
): SaveReading {
  try {
    const scene = readSavedScene(save, links.scene);
    const indoors = new Map<string, SavedSpots>();
    const unvisited = new Set<string>();
    for (const { id, interior = '' } of markers) {
      const itemLinks = links.interiors[interior];
      const building = links.buildings[id] ?? layouts.get(id)?.building;
      if (!itemLinks) continue;
      const inside = building ? readSavedBuilding(save, scene, building) : scene;
      if (inside) {
        const items = interiors.get(interior)?.floors.flatMap((floor) => floor.markers) ?? [];
        indoors.set(id, savedSpots(items, itemLinks, inside, save.mode, links.itemNames));
      } else if (building) {
        unvisited.add(id);
      }
    }
    if (!scene) {
      if (indoors.size === 0) return {};
      return {
        region: { wasOutdoors: false, spots: new Map(), indoors, scattered: new Map(), unvisited },
      };
    }
    const spots = savedSpots(markers, links.markers, scene, save.mode, links.itemNames);
    const scattered = scatteredPieces(markers, links.markers, scene, links);
    return {
      region: {
        wasOutdoors: true,
        spots: withPieces(spots, scattered),
        indoors,
        scattered,
        unvisited,
      },
    };
  } catch (error) {
    console.warn(error);
    return { problem: SaveProblem.Unreadable };
  }
}

const noLayouts: SavedLayouts = new Map();

interface OpenedSave {
  save: GameSave;
  /** Undefined for the copy that was kept from an earlier visit. */
  source?: SaveSource;
  /** The file as it was read. */
  content: ArrayBuffer;
  /** By the scene of a region: the save that the region was last compared with. */
  compared: Map<string, GameSave>;
  /** The first one of this run that was opened. Regions that were not shown since then are compared with it. */
  first: GameSave;
}

type ReadSave = Pick<OpenedSave, 'save' | 'source' | 'content'>;

const readContent = (content: ArrayBuffer, source?: SaveSource): ReadSave => ({
  save: openGameSave(new Uint8Array(content)),
  source,
  content,
});

/** What is new about a save, beside what is known from the one that its run had before. */
function withHistory(read: ReadSave, before: OpenedSave | undefined): OpenedSave {
  return before && isLaterInRun(before.save, read.save)
    ? { ...read, first: before.first, compared: before.compared }
    : { ...read, first: read.save, compared: new Map() };
}

/** By run id. Also there after the player was on the world map, which takes the place of the region. */
let openedByRun: ReadonlyMap<string, OpenedSave> = new Map();

/** The copy of the run's save from an earlier visit. */
async function readKeptSave(runId: string): Promise<OpenedSave | undefined> {
  try {
    const kept = await keptFiles.read(keptSaveOf(runId));
    return kept && withHistory(readContent(kept.content), undefined);
  } catch (error) {
    console.warn(error);
    return undefined;
  }
}

/** Gives the one save that was kept before each run had its own to the run that the player is in. */
async function moveOldSave(runId: string): Promise<void> {
  const old = await keptFiles.read(KEPT_SAVE);
  if (!old) return;
  if (!(await keptFiles.read(keptSaveOf(runId)))) await keptFiles.keep(keptSaveOf(runId), old);
  await keptFiles.remove(KEPT_SAVE);
}

/** The player's runs, and what a save can do with them. */
interface RunsOfSaves {
  runs: readonly Run[];
  run: Run;
  /** Makes a run for the save, makes it the active one and returns its id. */
  addRunOfSave: (name: string, save: GameSave) => string;
  selectRun: (runId: string) => void;
  linkRun: (runId: string, save: GameSave) => void;
  markFound: (markerIds: readonly string[]) => void;
}

/** A save that is not the one of the active run. The player says in which run it goes. */
interface AskedSave {
  read: ReadSave;
  /** Those that it has already. */
  runs: readonly Run[];
}

/**
 * The save of the game that belongs to the active run, until the player closes it, and what it says about the markers. When
 * the browser allows it, the save is read again each time the game writes it. What the player took since the last one is
 * marked as found. For a save of another game the player is asked in which run it goes.
 */
export function useGameSave(
  markers: readonly Marker[],
  interiors: ReadonlyMap<string, Interior>,
  saveLinksSrc: string | undefined,
  { runs, run, addRunOfSave, selectRun, linkRun, markFound }: RunsOfSaves,
) {
  const [allOpened, setAllOpened] = useState(openedByRun);
  const [asked, setAsked] = useState<AskedSave>();
  const runId = run.id;
  const opened = allOpened.get(runId);
  const show = useCallback((inRun: string, next: OpenedSave | undefined) => {
    const changed = new Map(openedByRun);
    if (next) changed.set(inRun, next);
    else changed.delete(inRun);
    openedByRun = changed;
    setAllOpened(changed);
  }, []);
  /** Shows the save in the run, and keeps a copy for the next visit. */
  const openIn = useCallback(
    async (inRun: string, read: ReadSave) => {
      const before = openedByRun.get(inRun) ?? (await readKeptSave(inRun));
      // It still works without a copy, for example when the browser is out of space.
      await keptFiles.keep(keptSaveOf(inRun), { content: read.content }).catch(console.warn);
      show(inRun, withHistory(read, before));
    },
    [show],
  );
  const [fileProblem, setFileProblem] = useState<SaveProblem>();
  const save = opened?.save;
  const { links, hasFailed } = useSaveLinks(saveLinksSrc, save !== undefined);
  const layouts = useMemo(
    () => (save && links ? savedLayouts(markers, save, links) : noLayouts),
    [save, markers, links],
  );
  const known = useMemo(() => withSavedLayouts(markers, layouts), [markers, layouts]);
  const reading = useMemo(
    (): SaveReading => (save && links ? readRegion(save, known, interiors, links, layouts) : {}),
    [save, known, interiors, links, layouts],
  );

  useEffect(() => {
    // Without markers the region is still loading.
    if (!opened || !links || !reading.region || known.length === 0) return;
    const before = opened.compared.get(links.scene) ?? opened.first;
    if (before === opened.save) return;
    opened.compared.set(links.scene, opened.save);
    const { region } = readRegion(before, known, interiors, links, layouts);
    const taken = region ? takenThings(region, reading.region) : [];
    if (taken.length > 0) markFound(taken);
  }, [opened, links, reading, known, interiors, layouts, markFound]);

  useEffect(() => {
    if (openedByRun.has(runId)) return;
    moveOldSave(runId)
      .catch(console.warn)
      .then(() => readKeptSave(runId))
      .then((kept) => {
        // The player can have opened one in the meantime.
        if (kept && !openedByRun.has(runId)) show(runId, kept);
      });
  }, [runId, show]);

  const isLinked = run.saveSeed !== undefined && !isUnnamed(run);
  useEffect(() => {
    // Its save was opened before runs were linked to saves. This also stores the first run, which has no lasting id before.
    if (save && !isLinked) linkRun(runId, save);
  }, [save, isLinked, runId, linkRun]);

  useEffect(() => {
    if (!opened?.source?.isLive) return;
    const { source, content } = opened;
    let isCurrent = true;
    const check = async () => {
      try {
        // Not the date of the file: Firefox goes on giving the one from when it was opened.
        const now = await (await source.read()).arrayBuffer();
        if (!isCurrent || sameBytes(now, content)) return;
        const next = readContent(now, source);
        // The player can start another game in the place of this one.
        if (next.save.seed !== opened.save.seed) return;
        await openIn(runId, next);
        setFileProblem(undefined);
      } catch (error) {
        // The game may be writing it at this moment: the next check tries again, and until then the old one stays.
        console.debug(error);
      }
    };
    const timer = window.setInterval(check, SAVE_CHECK_MILLISECONDS);
    // Browsers slow the timer of a page down while the player is in the game.
    document.addEventListener('visibilitychange', check);
    return () => {
      isCurrent = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [opened, runId, openIn]);

  const open = async (source: SaveSource) => {
    try {
      const file = await source.read();
      if (file.size > MAX_SAVE_BYTES) {
        setFileProblem(SaveProblem.TooLarge);
        return;
      }
      const read = readContent(await file.arrayBuffer(), source);
      setFileProblem(undefined);
      const isOfRun = read.save.seed === undefined || read.save.seed === run.saveSeed;
      const others = runs.filter(({ saveSeed }) => saveSeed === read.save.seed);
      if (isOfRun) await openIn(runId, read);
      else setAsked({ read, runs: others });
    } catch (error) {
      console.warn(error);
      setFileProblem(SaveProblem.Unreadable);
    }
  };

  const liveSource = opened?.source?.isLive ? opened.source : undefined;
  return {
    save,
    region: reading.region,
    /** All markers of the region. Those whose inside the game shuffles have the one of this run. */
    markers: known,
    layouts,
    isLoading: save !== undefined && !links && !hasFailed,
    problem: fileProblem ?? reading.problem ?? (hasFailed ? SaveProblem.NotLoaded : undefined),
    open,
    /** Reads the save again now. Undefined when the browser does not allow it: the player has to choose the file again. */
    refresh: liveSource && (() => open(liveSource)),
    async close() {
      // First the copy, or a reload right after it would bring the save back.
      await keptFiles.remove(keptSaveOf(runId)).catch(console.warn);
      show(runId, undefined);
      setFileProblem(undefined);
    },
    /** Set while the player has to say in which run the save goes that they opened. */
    question: asked && {
      saveName: text.saveRun.save(asked.read.save.name, asked.read.save.fileName),
      newName: unusedName(
        asked.read.save.name || asked.read.save.fileName || text.runs.firstName,
        new Set(runs.map(({ name }) => name)),
      ),
      runs: asked.runs,
      async onSwitch(target: string) {
        setAsked(undefined);
        await openIn(target, asked.read);
        selectRun(target);
      },
      async onCreate(name: string) {
        setAsked(undefined);
        await openIn(addRunOfSave(name, asked.read.save), asked.read);
      },
    },
    dismissQuestion: () => setAsked(undefined),
    /** For a run that is deleted. */
    async forget(deletedRunId: string) {
      show(deletedRunId, undefined);
      await keptFiles.remove(keptSaveOf(deletedRunId)).catch(console.warn);
    },
  };
}
