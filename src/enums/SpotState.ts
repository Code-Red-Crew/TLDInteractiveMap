/** What a save of the game says about a marker. */
export enum SpotState {
  Here = 'here',
  /** The game picked its spot, but also rolls a chance for it that the save does not tell. */
  Possible = 'possible',
  /** The game left it out of this run. */
  LeftOut = 'left-out',
  /** An item that does not lie there: it was taken, or the game left it out. */
  Gone = 'gone',
}
