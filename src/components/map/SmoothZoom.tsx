import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { glideZoom } from './glideZoom';

/** Replaces Leaflet's zoom steps with a zoom that glides; see `glideZoom`. Draws nothing. */
export function SmoothZoom() {
  const map = useMap();
  useEffect(() => glideZoom(map), [map]);
  return null;
}
