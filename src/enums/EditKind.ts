/** What an edit does with something of the map. */
export enum EditKind {
  Changed = 'changed',
  Removed = 'removed',
  Copied = 'copied',
  NewMarker = 'new-marker',
  /** A trail with another course, or a new one. */
  Line = 'line',
}
