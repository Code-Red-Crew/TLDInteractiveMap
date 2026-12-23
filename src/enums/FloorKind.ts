/** Which floor of a building it is. Values are stored in the interior JSON files and in shared links. */
export enum FloorKind {
  Upper = 'upper',
  Upstairs = 'upstairs',
  Loft = 'loft',
  Ground = 'ground',
  Basement = 'basement',
  Lower = 'lower',
  /** Levels of buildings that are too tall for the names above, counted from the ground up, and of mines, from the top down. */
  Level1 = 'level-1',
  Level2 = 'level-2',
  Level3 = 'level-3',
  Level4 = 'level-4',
  Level5 = 'level-5',
  Level6 = 'level-6',
}
