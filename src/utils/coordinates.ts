import type { LatLngBoundsLiteral, LatLngTuple } from 'leaflet';
import type { Point, Size } from '../types/geometry';

/**
 * Markers are stored as image pixels measured from the top-left corner.
 * Leaflet's CRS.Simple puts the origin at the bottom-left, so y is flipped.
 */
export function toLatLng(point: Point, image: Size): LatLngTuple {
  return [image.height - point.y, point.x];
}

export function imageBounds(image: Size): LatLngBoundsLiteral {
  return [
    [0, 0],
    [image.height, image.width],
  ];
}
