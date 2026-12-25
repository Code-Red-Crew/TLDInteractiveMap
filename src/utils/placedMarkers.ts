import type { IndexedInterior, IndexedMarker } from '../data/searchIndex';
import { indoorId } from './interiors';
import { isInGame, namedForGame } from './markers';
import type { OwnedExpansions } from './ownedExpansions';

/** A marker and where it is. */
export interface PlacedMarker {
  marker: IndexedMarker;
  /** Set when it is inside a building. The marker's id is then the one in the interior's file. */
  inside?: { building: IndexedMarker; floorId: string };
}

/**
 * The markers of a region that the player's game has, and then those inside its buildings, once for each building
 * that has them.
 */
export function placedMarkers(
  markers: readonly IndexedMarker[],
  interiors: ReadonlyMap<string, IndexedInterior>,
  owned: OwnedExpansions,
): PlacedMarker[] {
  const inGame = (all: readonly IndexedMarker[]) =>
    namedForGame(all, owned).filter((marker) => isInGame(marker, owned));
  const outside = inGame(markers);
  return [
    ...outside.map((marker) => ({ marker })),
    ...outside.flatMap((building) => {
      const interior =
        building.interior === undefined ? undefined : interiors.get(building.interior);
      return (interior?.floors ?? []).flatMap(({ id: floorId, markers: indoor }) =>
        inGame(indoor).map((marker) => ({ marker, inside: { building, floorId } })),
      );
    }),
  ];
}

/** The id that is unique in the region. */
export const placedId = ({ marker, inside }: PlacedMarker) =>
  inside ? indoorId(inside.building.id, marker.id) : marker.id;
