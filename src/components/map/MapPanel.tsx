import { DomEvent } from 'leaflet';
import { useEffect, useRef, type ReactNode } from 'react';

interface MapPanelProps {
  className?: string;
  children: ReactNode;
}

/** Content that floats over the map. Clicks and scrolling inside it do not reach the map. */
export function MapPanel({ className = 'map-panel', children }: MapPanelProps) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!panel.current) return;
    DomEvent.disableClickPropagation(panel.current);
    DomEvent.disableScrollPropagation(panel.current);
  }, []);

  return (
    <div ref={panel} className={className}>
      {children}
    </div>
  );
}
