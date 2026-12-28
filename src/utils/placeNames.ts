import { PLACE_NAME_BOX, PLACE_NAME_SIZE } from '../constants/labels';
import { MIN_ZOOM } from '../constants/map';
import type { Place } from '../data/schema';
import { rotatePoint } from './rotation';

/** Size of the place names in screen pixels. */
export function placeNameSize(zoom: number): number {
  const { min, perZoom, max } = PLACE_NAME_SIZE;
  return Math.min(max, min + Math.max(0, zoom - MIN_ZOOM) * perZoom);
}

/**
 * The names that have room at this zoom, so that none is written over another. Where two do not fit, the first
 * one stays: larger places come first in the data. `rotation` is how far the map is turned, in degrees; the names stay upright.
 */
export function placesWithRoom(
  places: readonly Place[],
  zoom: number,
  rotation: number,
): readonly Place[] {
  const scale = 2 ** zoom;
  const onScreen = places.map((place) => ({
    ...rotatePoint({ x: place.x * scale, y: place.y * scale }, rotation),
    name: place.name,
    place,
  }));
  return namesWithRoom(onScreen, placeNameSize(zoom)).map(({ place }) => place);
}

/** Those of the names on the screen, written in `size` pixels, that no earlier one is in the way of. */
export function namesWithRoom<T extends Place>(names: readonly T[], size: number): readonly T[] {
  const written: { x: number; y: number; width: number }[] = [];
  return names.filter(({ name, x, y }) => {
    const width = name.length * size * PLACE_NAME_BOX.widthPerLetter;
    const hasRoom = written.every(
      (other) =>
        Math.abs(other.x - x) >= (other.width + width) / 2 ||
        Math.abs(other.y - y) >= size * PLACE_NAME_BOX.height,
    );
    if (hasRoom) written.push({ x, y, width });
    return hasRoom;
  });
}
