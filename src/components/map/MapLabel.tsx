import { divIcon } from 'leaflet';
import { useMemo } from 'react';
import { Marker } from 'react-leaflet';
import { LABEL_PANE } from '../../constants/labels';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';

interface MapLabelProps {
  position: Point;
  image: Size;
  text: string;
  className: string;
}

/** Text written on the map, centred on a point. It keeps its size while the map zooms, and stays upright. */
export function MapLabel({ position, image, text, className }: MapLabelProps) {
  const icon = useMemo(() => {
    const label = document.createElement('span');
    label.textContent = text;
    return divIcon({ html: label, className: `map-label ${className}`, iconSize: [0, 0] });
  }, [text, className]);

  return (
    <Marker
      position={toLatLng(position, image)}
      icon={icon}
      pane={LABEL_PANE.name}
      interactive={false}
      keyboard={false}
    />
  );
}
