import { useLayoutEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useMap } from 'react-leaflet';

interface MapOverlayProps {
  /** The visible area of the map, which does not turn. */
  frame: HTMLElement;
  children: ReactNode;
}

/**
 * What lies over the map but does not turn with it: panels, and Leaflet's own controls. They are beside the map
 * on the page, not in it. Turning them back inside a turning map makes them shake and blur.
 */
export function MapOverlay({ frame, children }: MapOverlayProps) {
  const map = useMap();

  useLayoutEffect(() => {
    // Leaflet removes it together with the map, wherever it is.
    if (map._controlContainer) frame.append(map._controlContainer);
  }, [map, frame]);

  return createPortal(<div className="map-overlay">{children}</div>, frame);
}
