import { useEffect, useMemo, useState } from 'react';
import { MAX_SAVE_BYTES, SAVE_CHECK_MILLISECONDS } from '../constants/gameSave';
import { KEPT_SAVE } from '../constants/storage';
import type { Interior } from '../data/interiorSchema';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SaveProblem } from '../enums/SaveProblem';
import type { GameSave, SavedRegion, SavedSpots } from '../types/gameSave';
import type { SaveSource } from '../types/saveSource';
import { useSaveLinks } from './useSaveLinks';
import { keptFiles } from '../utils/keptFile';
import { openGameSave, readSavedBuilding, readSavedScene } from '../utils/gameSave';
import { sameBytes } from '../utils/sameBytes';
import { savedLayouts, withSavedLayouts, type SavedLayouts } from '../utils/savedLayouts';
import { savedSpots } from '../utils/savedSpots';
import { isLaterInRun, takenThings } from '../utils/takenThings';
import { scatteredPieces, withPieces } from '../utils/scatteredPieces';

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

/** What is new about a save, beside what is known from an earlier one of the same run. */
function withHistory(opened: Pick<OpenedSave, 'save' | 'source' | 'content'>): OpenedSave {
  const { save } = opened;
  return lastOpened && isLaterInRun(lastOpened.save, save)
    ? { ...opened, first: lastOpened.first, compared: lastOpened.compared }
    : { ...opened, first: save, compared: new Map() };
}

/** Also there after the player was on the world map, which takes the place of the region. */
let lastOpened: OpenedSave | undefined;

/** Reads the save, and keeps a copy for the next visit. */
async function openContent(content: ArrayBuffer, source: SaveSource): Promise<OpenedSave> {
  const opened = withHistory({ save: openGameSave(new Uint8Array(content)), source, content });
  // It still works without a copy, for example when the browser is out of space.
  await keptFiles.keep(KEPT_SAVE, { content }).catch(console.warn);
  return opened;
}

async function readKeptSave(): Promise<OpenedSave | undefined> {
  try {
    const kept = await keptFiles.read(KEPT_SAVE);
    return kept && withHistory({ ...kept, save: openGameSave(new Uint8Array(kept.content)) });
  } catch (error) {
    console.warn(error);
    return undefined;
  }
}

/**
 * A save of the game that the player opened, until they close it, and what it says about the markers. When the browser
 * allows it, the save is read again each time the game writes it. `onTaken` gets the ids of the markers whose things the
 * player took since the last save.
 */
export function useGameSave(
  markers: readonly Marker[],
  interiors: ReadonlyMap<string, Interior>,
  saveLinksSrc: string | undefined,
  onTaken: (markerIds: readonly string[]) => void,
) {
  const [opened, setOpened] = useState(lastOpened);
  const show = (next: OpenedSave | undefined) => {
    lastOpened = next;
    setOpened(next);
  };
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
    if (taken.length > 0) onTaken(taken);
  }, [opened, links, reading, known, interiors, layouts, onTaken]);

  useEffect(() => {
    if (lastOpened) return;
    readKeptSave().then((kept) => {
      // The player can have opened one in the meantime.
      if (kept && !lastOpened) show(kept);
    });
  }, []);

  useEffect(() => {
    if (!opened?.source?.isLive) return;
    const { source, content } = opened;
    let isCurrent = true;
    const check = async () => {
      try {
        // Not the date of the file: Firefox goes on giving the one from when it was opened.
        const now = await (await source.read()).arrayBuffer();
        if (!isCurrent || sameBytes(now, content)) return;
        const next = await openContent(now, source);
        if (!isCurrent) return;
        show(next);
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
  }, [opened]);

  const open = async (source: SaveSource) => {
    try {
      const file = await source.read();
      if (file.size > MAX_SAVE_BYTES) {
        setFileProblem(SaveProblem.TooLarge);
        return;
      }
      show(await openContent(await file.arrayBuffer(), source));
      setFileProblem(undefined);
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
      await keptFiles.remove(KEPT_SAVE).catch(console.warn);
      show(undefined);
      setFileProblem(undefined);
    },
  };
}
