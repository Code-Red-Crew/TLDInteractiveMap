import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { turnMapInput } from './turnMapInput';

interface MapRotationProps {
  /** Degrees the map is turned clockwise. The map's CSS turns it; this fixes Leaflet's input to match. */
  rotation: number;
}

/** Keeps Leaflet's pointer, drag and arrow-key handling in step with the turned map. Draws nothing. */
export function MapRotation({ rotation }: MapRotationProps) {
  const map = useMap();
  useEffect(() => turnMapInput(map, rotation), [map, rotation]);
  return null;
}
