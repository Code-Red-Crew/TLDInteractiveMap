import type { LatLngBoundsLiteral, LatLngLiteral, LatLngTuple } from 'leaflet';
import { PAN_MARGIN } from '../constants/map';
import type { Point, Size } from '../types/geometry';

/**
 * Markers are stored as image pixels measured from the top-left corner.
 * Leaflet's CRS.Simple puts the origin at the bottom-left, so y is flipped.
 */
export function toLatLng(point: Point, image: Size): LatLngTuple {
  return [image.height - point.y, point.x];
}

/** The reverse of `toLatLng`, rounded to whole pixels. */
export function fromLatLng({ lat, lng }: LatLngLiteral, image: Size): Point {
  return { x: Math.round(lng), y: Math.round(image.height - lat) };
}

export function isInside({ x, y }: Point, { width, height }: Size): boolean {
  return x >= 0 && y >= 0 && x <= width && y <= height;
}

/** The area that the view stays in: past each edge of the image by a part of its size, or by `room` if that is more. */
export function panBounds({ width, height }: Size, room = 0): LatLngBoundsLiteral {
  const across = Math.max(width * PAN_MARGIN, room);
  const down = Math.max(height * PAN_MARGIN, room);
  return [
    [-down, -across],
    [height + down, width + across],
  ];
}

export function imageBounds(image: Size): LatLngBoundsLiteral {
  return [
    [0, 0],
    [image.height, image.width],
  ];
}
