import type { Interior } from '../data/interiorSchema.ts';
import type { Region } from '../data/schema.ts';
import { allTileSrcs } from './tiles.ts';

/** Every image that a region needs, with the plans of its buildings. Each file once. */
export function regionFiles(image: Region['image'], interiors: readonly Interior[]): string[] {
  return [
    ...new Set([
      image.src,
      ...(image.heights ? [image.heights.src, image.heights.plainMap] : []),
      ...(image.tiles ? allTileSrcs(image.tiles) : []),
      ...interiors.flatMap(({ floors }) => floors.map(({ plan }) => plan.src)),
    ]),
  ];
}
