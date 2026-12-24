import type { SpotState } from '../enums/SpotState';
import type { SurvivalMode } from '../enums/SurvivalMode';

/** A save of the game that the player opened. Its scenes are still packed. */
export interface GameSave {
  name: string;
  /** When the game wrote it. Undefined when it does not say. */
  savedAt: Date | undefined;
  /** Undefined for a custom game or a challenge. */
  mode: SurvivalMode | undefined;
  /** By the game's name of the scene. Only those that the player was in. */
  scenes: Readonly<Record<string, string>>;
}

/** What a save says about the markers of a region that it knows. */
export interface SavedRegion {
  /** By marker id. */
  spots: SavedSpots;
  /** Of the things inside: by the id of the building's marker, and then by their id in the interior. */
  indoors: ReadonlyMap<string, SavedSpots>;
  /** Ids of the buildings that the player was never inside, so that the save knows nothing of them. */
  unvisited: ReadonlySet<string>;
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
