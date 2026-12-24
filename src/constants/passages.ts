import { MarkerType } from '../enums/MarkerType';

/**
 * Markers of these types that open the same plan are entrances of one cave or mine. Buildings are not: houses that look
 * alike share a plan.
 */
export const PASSAGE_ENTRANCE_TYPES: ReadonlySet<MarkerType> = new Set([
  MarkerType.Cave,
  MarkerType.RegionTransition,
]);

/** Round dots, in screen pixels. A player's own routes have dashes. */
export const PASSAGE_STYLE = {
  color: '#2b2721',
  weight: 4,
  dashArray: '0.1 9',
};
