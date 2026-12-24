import { useMemo, useState } from 'react';
import { MAX_SAVE_BYTES } from '../constants/gameSave';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SaveProblem } from '../enums/SaveProblem';
import type { GameSave, SavedSpot } from '../types/gameSave';
import { openGameSave, readSavedScene } from '../utils/gameSave';
import { savedSpots } from '../utils/savedSpots';

interface SaveReading {
  /** By marker id. Undefined: the player was never in the region. */
  spots?: ReadonlyMap<string, SavedSpot>;
  problem?: SaveProblem;
}

function readSpots(save: GameSave, markers: readonly Marker[], links: SaveLinks): SaveReading {
  try {
    const scene = readSavedScene(save, links.scene);
    return { spots: scene && savedSpots(markers, links, scene, save.mode) };
  } catch (error) {
    console.warn(error);
    return { problem: SaveProblem.Unreadable };
  }
}

/** A save of the game that the player opened, until they leave the page, and what it says about the markers. */
export function useGameSave(markers: readonly Marker[], links: SaveLinks | undefined) {
  const [save, setSave] = useState<GameSave>();
  const [fileProblem, setFileProblem] = useState<SaveProblem>();
  const reading = useMemo(
    (): SaveReading => (save && links ? readSpots(save, markers, links) : {}),
    [save, markers, links],
  );

  return {
    save,
    spots: reading.spots,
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
