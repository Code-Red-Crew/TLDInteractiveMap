import type { Interior } from '../data/interiorSchema.ts';
import type { Marker, Region } from '../data/schema.ts';
import { allTileSrcs } from './tiles.ts';

/** The insides that a building has, or can have. */
export const interiorIdsOf = ({ interior, layouts }: Pick<Marker, 'interior' | 'layouts'>) => [
  ...(interior === undefined ? [] : [interior]),
  ...(layouts ?? []).map((layout) => layout.interior),
];

/** Every file of public/ that a region needs, with the plans of its buildings. Each file once. */
export function regionFiles(image: Region['image'], interiors: readonly Interior[]): string[] {
  return [
    ...new Set([
      image.src,
      ...(image.heights ? [image.heights.src, image.heights.plainMap] : []),
      ...(image.tiles ? allTileSrcs(image.tiles) : []),
      ...(image.terrain ? [image.terrain.src, image.terrain.surface] : []),
      ...interiors.flatMap(({ floors, rooms }) => [
        ...floors.map(({ plan }) => plan.src),
        ...(rooms === undefined ? [] : [rooms]),
      ]),
    ]),
  ];
}
