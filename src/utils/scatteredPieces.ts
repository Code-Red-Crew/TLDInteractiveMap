import type { MarkerLinks, SavedMap, SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SpotState } from '../enums/SpotState';
import type { SavedSpots, ScatteredPieces } from '../types/gameSave';
import type { SavedPosition, SavedScene } from './gameSave';
import { firstOf, savedObject } from './savedSpots';

function pieceOf(
  { id, type, modes, expansion }: Marker,
  { name, x, z }: SavedPosition,
  map: SavedMap,
  itemNames: SaveLinks['itemNames'],
): Marker {
  const at = {
    x: Math.round((x - map.left) * map.pixelsPerMetre),
    y: Math.round((map.top - z) * map.pixelsPerMetre),
  };
  return {
    // By its place, so that it is the same one after others were taken.
    id: `${id}~${Math.round(x * 10)}~${Math.round(z * 10)}`,
    type,
    name: itemNames[name] ?? name,
    ...(modes && { modes }),
    ...(expansion && { expansion }),
    ...at,
  };
}

/** What lies in each area where the game scattered things, by the id of the area's marker. */
export function scatteredPieces(
  markers: readonly Marker[],
  links: MarkerLinks,
  saved: SavedScene,
  { map, itemNames }: Pick<SaveLinks, 'map' | 'itemNames'>,
): Map<string, ScatteredPieces> {
  return new Map(
    markers.flatMap((marker): [string, ScatteredPieces][] => {
      const objects = links[marker.id] ?? [];
      const known = objects.flatMap((object) => {
        const state = object.scatter && savedObject(object, saved)?.state;
        if (!state) return [];
        const isHere = state === SpotState.Here;
        return [isHere ? (firstOf(object.scatter ?? [], saved.scattered) ?? []) : []];
      });
      const things = known.flat();
      if (things.length === 0) return [];
      return [
        [
          marker.id,
          {
            pieces: things.map((thing) => pieceOf(marker, thing, map, itemNames)),
            isAll: known.length === objects.length,
          },
        ],
      ];
    }),
  );
}

/** With the pieces instead of their areas: they are what is confirmed. */
export function withPieces(
  spots: SavedSpots,
  scattered: ReadonlyMap<string, ScatteredPieces>,
): SavedSpots {
  return new Map([
    ...[...spots].filter(([id]) => !scattered.has(id)),
    ...[...scattered.values()].flatMap(({ pieces }) =>
      pieces.map(({ id }) => [id, { state: SpotState.Here }] as const),
    ),
  ]);
}
