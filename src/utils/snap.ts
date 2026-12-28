/** The steps in which things are moved and turned by hand. */
export interface SnapSteps {
  /** Metres between the lines of a grid that begins in the corner of the map. */
  metres: number;
  degrees: number;
}

/** The nearest multiple of a step, without the digits that computers add to it. */
export const snapTo = (value: number, step: number): number =>
  Number((Math.round(value / step) * step).toFixed(6));
