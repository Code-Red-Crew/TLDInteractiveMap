/** How the game picks a random marker. Values are stored in the region JSON files, so do not change them. */
export enum RandomKind {
  /** The game turns on a few of a group of spots. */
  Spots = 'spots',
  /** The game builds one of several layouts of a place; this marker is in one of them. */
  Layouts = 'layouts',
}
