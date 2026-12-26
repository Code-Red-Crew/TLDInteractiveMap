/** Whether a map is stored on the player's device. */
export enum OfflineState {
  NotSaved = 'not-saved',
  Saving = 'saving',
  Saved = 'saved',
  /** The player wants it, but not everything of its present version could be stored. */
  Failed = 'failed',
}
