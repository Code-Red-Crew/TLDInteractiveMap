import { useEffect, useMemo, useState } from 'react';
import { MAX_SAVE_BYTES, SAVE_CHECK_MILLISECONDS } from '../constants/gameSave';
import type { Interior } from '../data/interiorSchema';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SaveProblem } from '../enums/SaveProblem';
import type { GameSave, SavedRegion, SavedSpots } from '../types/gameSave';
import type { SaveSource } from '../types/saveSource';
import { openGameSave, readSavedBuilding, readSavedScene } from '../utils/gameSave';
import { savedSpots } from '../utils/savedSpots';

const openFile = async (file: File) => openGameSave(new Uint8Array(await file.arrayBuffer()));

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
): SaveReading {
  try {
    const scene = readSavedScene(save, links.scene);
    if (!scene) return {};
    const indoors = new Map<string, SavedSpots>();
    const unvisited = new Set<string>();
    for (const { id, interior = '' } of markers) {
      const itemLinks = links.interiors[interior];
      const building = links.buildings[id];
      if (!itemLinks) continue;
      const inside = building ? readSavedBuilding(save, scene, building) : scene;
      if (inside) {
        const items = interiors.get(interior)?.floors.flatMap((floor) => floor.markers) ?? [];
        indoors.set(id, savedSpots(items, itemLinks, inside, save.mode, links.itemNames));
      } else {
        unvisited.add(id);
      }
    }
    const spots = savedSpots(markers, links.markers, scene, save.mode, links.itemNames);
    return { region: { spots, indoors, unvisited } };
  } catch (error) {
    console.warn(error);
    return { problem: SaveProblem.Unreadable };
  }
}

interface OpenedSave {
  save: GameSave;
  source: SaveSource;
  /** When the game wrote it, in milliseconds. */
  savedAt: number;
}

/**
 * A save of the game that the player opened, until they leave the page, and what it says about the markers. When the
 * browser allows it, the save is read again each time the game writes it.
 */
export function useGameSave(
  markers: readonly Marker[],
  interiors: ReadonlyMap<string, Interior>,
  links: SaveLinks | undefined,
) {
  const [opened, setOpened] = useState<OpenedSave>();
  const [fileProblem, setFileProblem] = useState<SaveProblem>();
  const save = opened?.save;
  const reading = useMemo(
    (): SaveReading => (save && links ? readRegion(save, markers, interiors, links) : {}),
    [save, markers, interiors, links],
  );

  useEffect(() => {
    if (!opened?.source.isLive) return;
    const { source, savedAt } = opened;
    let isCurrent = true;
    const check = async () => {
      try {
        const file = await source.read();
        if (!isCurrent || file.lastModified === savedAt) return;
        const next = await openFile(file);
        if (!isCurrent) return;
        setOpened({ save: next, source, savedAt: file.lastModified });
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
      setOpened({ save: await openFile(file), source, savedAt: file.lastModified });
      setFileProblem(undefined);
    } catch (error) {
      console.warn(error);
      setFileProblem(SaveProblem.Unreadable);
    }
  };

  return {
    save,
    savedAt: opened?.savedAt,
    region: reading.region,
    problem: fileProblem ?? reading.problem,
    open,
    /** Reads the save again now. Undefined when the browser does not allow it: the player has to choose the file again. */
    refresh: opened?.source.isLive ? () => open(opened.source) : undefined,
    close() {
      setOpened(undefined);
      setFileProblem(undefined);
    },
  };
}
