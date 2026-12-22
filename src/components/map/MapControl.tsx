import { Control, DomEvent, type ControlPosition } from 'leaflet';
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useMap } from 'react-leaflet';

interface MapControlProps {
  /** Corner of the map. Leaflet stacks the controls of one corner. */
  position: ControlPosition;
  className: string;
  children: ReactNode;
}

/** React content as a Leaflet control, so it lines up with Leaflet's own controls such as zoom. */
export function MapControl({ position, className, children }: MapControlProps) {
  const map = useMap();
  const [element] = useState(() => {
    const div = document.createElement('div');
    div.className = className;
    DomEvent.disableClickPropagation(div);
    DomEvent.disableScrollPropagation(div);
    return div;
  });

  useEffect(() => {
    const control = new Control({ position });
    control.onAdd = () => element;
    control.addTo(map);
    return () => {
      control.remove();
    };
  }, [map, element, position]);

  return createPortal(children, element);
}
