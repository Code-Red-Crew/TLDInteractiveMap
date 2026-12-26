import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { EMPTY_IMAGE, PAPER_PANE } from '../../constants/paper';
import type { Size } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';
import { StretchedImageOverlay } from './StretchedImageOverlay';

/** The grain of the paper, over the whole map: a small texture that repeats. It moves with the map. */
export function PaperGrain({ width, height }: Size) {
  const map = useMap();

  useEffect(() => {
    const overlay = new StretchedImageOverlay(EMPTY_IMAGE, imageBounds({ width, height }), {
      pane: PAPER_PANE.name,
      className: 'paper-grain',
      isRedrawn: true,
    });
    overlay.addTo(map);
    // It is not a map image, which the brightness setting dims.
    overlay.getElement()?.classList.remove('leaflet-image-layer');
    return () => {
      overlay.remove();
    };
  }, [map, width, height]);

  return null;
}
