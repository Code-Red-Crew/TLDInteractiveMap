/** What an edit does with something of the map. */
export enum EditKind {
  Changed = 'changed',
  Removed = 'removed',
  Copied = 'copied',
  NewMarker = 'new-marker',
  /** A thing with a shape of another map, or of something that belongs to one marker. */
  NewShape = 'new-shape',
  /** A trail with another course, or a new one. */
  Line = 'line',
}
