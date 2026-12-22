import { useEffect, useLayoutEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { coverTurn } from './coverTurn';
import { turnMapInput } from './turnMapInput';

interface MapRotationProps {
  /** Degrees the map is turned clockwise. The map's CSS turns it; this makes Leaflet and its size match. */
  rotation: number;
}

/** Keeps Leaflet's pointer, drag and arrow-key handling in step with the turned map. Draws nothing. */
export function MapRotation({ rotation }: MapRotationProps) {
  const map = useMap();
  const shownRotation = useRef(rotation);

  useEffect(() => turnMapInput(map, rotation), [map, rotation]);

  useLayoutEffect(() => {
    if (shownRotation.current === rotation) return;
    shownRotation.current = rotation;
    return coverTurn(map);
  }, [map, rotation]);

  return null;
}
