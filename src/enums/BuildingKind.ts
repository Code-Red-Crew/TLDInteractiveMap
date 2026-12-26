/** Buildings that the 3D map draws in their own way. The files of the 3D maps have these values. */
export enum BuildingKind {
  Cabin = 'cabin',
  /** In the middle of a deck with a railing. */
  DeckCabin = 'deck-cabin',
  /** Long and high, with a small room before its door. */
  Homestead = 'homestead',
  Office = 'office',
  Trailer = 'trailer',
  Barn = 'barn',
  /** For ice fishing. */
  Hut = 'hut',
  /** Of a hunter: a small one on legs. */
  Blind = 'blind',
  /** A tower with a cabin on top. */
  Lookout = 'lookout',
  FallenLookout = 'fallen-lookout',
  /** One end of a house that broke apart: open towards its marker. */
  Ruin = 'ruin',
  /** Of a radio station. */
  Mast = 'mast',
  Steps = 'steps',
}
