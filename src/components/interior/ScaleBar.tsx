import { useState } from 'react';
import { useMapEvents } from 'react-leaflet';
import { MAX_SCALE_BAR_PIXELS } from '../../constants/interiors';
import { text } from '../../text_resources';
import { scaleBarMetres } from '../../utils/scaleBar';

interface ScaleBarProps {
  /** Of the plan at its own size. */
  pixelsPerMetre: number;
}

/** How long some metres are on the plan at its present zoom. */
export function ScaleBar({ pixelsPerMetre }: ScaleBarProps) {
  const map = useMapEvents({ zoom: () => setZoom(map.getZoom()) });
  const [zoom, setZoom] = useState(() => map.getZoom());
  const pixels = pixelsPerMetre * map.getZoomScale(zoom, 0);
  const metres = scaleBarMetres(pixels, MAX_SCALE_BAR_PIXELS);

  return (
    <p className="scale-bar">
      <span style={{ width: metres * pixels }} aria-hidden="true" />
      {text.interior.metres(metres)}
    </p>
  );
}
