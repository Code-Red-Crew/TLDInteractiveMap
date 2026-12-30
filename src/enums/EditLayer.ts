/** Kinds of things that the workshop can edit. The files in `src/data/edits` have these names. */
export enum EditLayer {
  Markers = 'markers',
  /** Names written on the map. */
  Names = 'names',
  /** Ways to other floors on the plan of a building. */
  Stairs = 'stairs',
  /** Vehicles too. */
  Buildings = 'buildings',
  /** Buildings that have burnt down in some runs. */
  Burnable = 'burnable',
  /** Our own mouths of caves. Those among the shapes of the game are things. */
  CaveMouths = 'cave-mouths',
  Rails = 'rails',
  Things = 'things',
  Walls = 'walls',
  Trees = 'trees',
  /** Dashed ways on foot, drawn into the pictures of the map. */
  Trails = 'trails',
}
