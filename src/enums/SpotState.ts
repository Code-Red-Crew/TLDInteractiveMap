/** What a save of the game says about a marker. */
export enum SpotState {
  Here = 'here',
  /** The game left it out of this run. */
  LeftOut = 'left-out',
  /** An item that does not lie there: it was taken, or the game left it out. */
  Gone = 'gone',
}
