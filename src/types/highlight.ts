import type { HighlightKind } from '../enums/HighlightKind';

/** What the player asked to see: its markers stand out, and the others are faded. */
export type Highlight =
  | { kind: HighlightKind.Item; item: string }
  /** The random group of a marker, whose id is the one it has in its region. */
  | { kind: HighlightKind.Group; regionId: string; markerId: string };
