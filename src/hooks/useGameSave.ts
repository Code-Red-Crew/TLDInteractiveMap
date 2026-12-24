import { useMemo, useState } from 'react';
import { MAX_SAVE_BYTES } from '../constants/gameSave';
import type { Interior } from '../data/interiorSchema';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SaveProblem } from '../enums/SaveProblem';
import type { GameSave, SavedRegion } from '../types/gameSave';
import { openGameSave, readSavedScene } from '../utils/gameSave';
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
    const indoors = Object.entries(links.interiors).map(([id, itemLinks]) => {
      const items = interiors.get(id)?.floors.flatMap((floor) => floor.markers) ?? [];
      return [id, savedSpots(items, itemLinks, scene, save.mode)] as const;
    });
    const spots = savedSpots(markers, links.markers, scene, save.mode);
    return { region: { spots, indoors: new Map(indoors) } };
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
