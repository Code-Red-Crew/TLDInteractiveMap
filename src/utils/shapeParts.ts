import type { Span } from './shapeFrame';

export type Footprint = readonly [length: number, width: number];

/** From one side of the middle to the other. */
export const around = (length: number): Span => [-length / 2, length / 2];

/** The corners of a footprint, one after the other. */
export const cornersOf = ([length, width]: Footprint) => {
  const [u, v] = [length / 2, width / 2];
  return [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ] as const;
};
