/** Metres: the squares that the ground of a cave is made of when all of its levels are shown as one. */
export const GROUND_SQUARE = 0.5;

/** A square and those around it that the ground goes on under the rock: columns and rows away. */
export const AROUND_SQUARE: readonly (readonly [number, number])[] = [
  [0, 0],
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
];
