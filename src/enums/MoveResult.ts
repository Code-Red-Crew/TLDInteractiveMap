/** What became of the runs from the old address of the site. */
export enum MoveResult {
  /** They are here now. */
  Taken = 'taken',
  /** This browser has runs here already, so the player decides. */
  Undecided = 'undecided',
  /** They could not be read or saved. */
  Failed = 'failed',
}
