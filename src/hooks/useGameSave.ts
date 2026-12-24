import { useMemo, useState } from 'react';
import { MAX_SAVE_BYTES } from '../constants/gameSave';
import type { Interior } from '../data/interiorSchema';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SaveProblem } from '../enums/SaveProblem';
import type { GameSave, SavedRegion, SavedSpots } from '../types/gameSave';
import { openGameSave, readSavedBuilding, readSavedScene } from '../utils/gameSave';
import { savedSpots } from '../utils/savedSpots';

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

/** A save of the game that the player opened, until they leave the page, and what it says about the markers. */
export function useGameSave(
  markers: readonly Marker[],
  interiors: ReadonlyMap<string, Interior>,
  links: SaveLinks | undefined,
) {
  const [save, setSave] = useState<GameSave>();
  const [fileProblem, setFileProblem] = useState<SaveProblem>();
  const reading = useMemo(
    (): SaveReading => (save && links ? readRegion(save, markers, interiors, links) : {}),
    [save, markers, interiors, links],
  );

  return {
    save,
    region: reading.region,
    problem: fileProblem ?? reading.problem,
    async open(file: File) {
      try {
        if (file.size > MAX_SAVE_BYTES) {
          setFileProblem(SaveProblem.TooLarge);
          return;
        }
        setSave(openGameSave(new Uint8Array(await file.arrayBuffer())));
        setFileProblem(undefined);
      } catch (error) {
        console.warn(error);
        setFileProblem(SaveProblem.Unreadable);
      }
    },
    close() {
      setSave(undefined);
      setFileProblem(undefined);
    },
  };
}
