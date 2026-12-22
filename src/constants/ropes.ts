/** One line of a rope drawing. They are drawn over each other, in order, with round ends. */
export interface RopeStroke {
  color: string;
  width: number;
  /** Lengths of dashes and gaps. A dash of almost nothing is a dot. */
  dash?: number[];
}

/** A hemp rope on a paper edge. */
export const ROPE_IN_PLACE: RopeStroke[] = [
  { color: '#efe8d8', width: 8.5 },
  { color: '#1c1915', width: 6 },
  { color: '#d3a45c', width: 3.6 },
];

/** The slanted lines between the strands: pixels between them, half their length, and their angle. */
export const ROPE_TWIST = { spacing: 3.8, reach: 1.9, slant: 0.95, color: '#7d5526', width: 1.2 };

/** Where the player's own rope goes: only a trace of dots. */
export const ROPE_MISSING: RopeStroke[] = [
  { color: '#efe8d8', width: 6.5 },
  { color: '#1c1915', width: 2.8, dash: [0.1, 6] },
];

/** The empty ring of the anchor, halfway along the trace. */
export const ANCHOR_RING = { radius: 5, color: '#1c1915', width: 2, fill: '#efe8d8' };

/** How far a rope hangs to the side of a straight line, as a part of its length. */
export const ROPE_SAG = 0.14;
