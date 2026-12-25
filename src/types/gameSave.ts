import type { Marker } from '../data/schema';
import type { SpotState } from '../enums/SpotState';
import type { SurvivalMode } from '../enums/SurvivalMode';

/** A save of the game that the player opened. Its scenes are still packed. */
export interface GameSave {
  /** What the player sees in the game. */
  name: string;
  /** What the game calls the file. Empty when it does not say. */
  fileName: string;
  /** When the game wrote it. Undefined when it does not say. */
  savedAt: Date | undefined;
  /** The number that the game rolled for the run. It stays the same in all saves of the run. */
  seed: number | undefined;
  /** Undefined for a custom game or a challenge. */
  mode: SurvivalMode | undefined;
  /** Which scene each bunker that the game shuffles got as its inside, by the bunker's id. */
  insides: ReadonlyMap<string, string>;
  /** By the game's name of the scene. Only those that the player was in. */
  scenes: Readonly<Record<string, string>>;
}

/** What a save says about the markers of a region that it knows. */
export interface SavedRegion {
  /** False: the player was only inside its buildings, so the save knows nothing of what is outdoors. */
  wasOutdoors: boolean;
  /** By marker id. */
  spots: SavedSpots;
  /** Of the things inside: by the id of the building's marker, and then by their id in the interior. */
  indoors: ReadonlyMap<string, SavedSpots>;
  /** By the id of the marker of an area where the game scattered things. */
  scattered: ReadonlyMap<string, ScatteredPieces>;
  /** Ids of the buildings that the player was never inside, so that the save knows nothing of them. */
  unvisited: ReadonlySet<string>;
}

/** The things that lie in an area, such as each of its sticks. They take the place of the area's marker. */
export interface ScatteredPieces {
  /** Each where it lies. */
  pieces: readonly Marker[];
  /** False: the game did not scatter everything yet, so the marker of the area stays too. */
  isAll: boolean;
}

export type SavedSpots = ReadonlyMap<string, SavedSpot>;

/** What a save says about a marker. */
export interface SavedSpot {
  state: SpotState;
  /** For spots of one of several items: those that lie there. */
  items?: readonly string[];
  /** For containers. */
  contents?: {
    items: readonly string[];
    isSearched: boolean;
  };
}
