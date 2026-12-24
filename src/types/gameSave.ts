import type { SpotState } from '../enums/SpotState';
import type { SurvivalMode } from '../enums/SurvivalMode';

/** A save of the game that the player opened. Its scenes are still packed. */
export interface GameSave {
  name: string;
  /** Undefined for a custom game or a challenge. */
  mode: SurvivalMode | undefined;
  /** By the game's name of the scene. Only those that the player was in. */
  scenes: Readonly<Record<string, string>>;
}

/** What a save says about the markers of a region that it knows. */
export interface SavedRegion {
  /** By marker id. */
  spots: SavedSpots;
  /** Of the things inside: by the id of the interior, and then by marker id. */
  indoors: ReadonlyMap<string, SavedSpots>;
}

export type SavedSpots = ReadonlyMap<string, SavedSpot>;

/** What a save says about a marker. */
export interface SavedSpot {
  state: SpotState;
  /** For spots of one of several items: the game's names of those that lie there. */
  items?: readonly string[];
  /** For containers. */
  contents?: {
    /** The game's names of the items. */
    items: readonly string[];
    isSearched: boolean;
  };
}
