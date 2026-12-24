/** Why a save of the game cannot be shown on the map. */
export enum SaveProblem {
  TooLarge = 'too-large',
  /** Another file, or a format that a game update changed. */
  Unreadable = 'unreadable',
}
