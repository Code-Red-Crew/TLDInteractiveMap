import { SCALE_BAR_METRES } from '../constants/interiors';

/** The longest round number of metres that fits in a bar of `maxPixels`; the shortest one if none does. */
export function scaleBarMetres(pixelsPerMetre: number, maxPixels: number): number {
  const [shortest] = SCALE_BAR_METRES;
  return SCALE_BAR_METRES.findLast((metres) => metres * pixelsPerMetre <= maxPixels) ?? shortest;
}
