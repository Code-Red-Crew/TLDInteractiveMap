import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

/** Tells Leaflet when the map gets more or less room. By itself it notices only the window. */
export function FitToContainer() {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  return null;
}
