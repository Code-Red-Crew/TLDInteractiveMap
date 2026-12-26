import type { LatLngBoundsLiteral } from 'leaflet';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { LoadState } from '../../enums/LoadState';
import type { Size } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';
import { StretchedImageOverlay } from './StretchedImageOverlay';

interface OverviewImageProps extends Size {
  url: string;
  // Keep this the same between renders, or the image loads again.
  onStateChange: (state: LoadState) => void;
}

/** The whole map as one image. */
export function OverviewImage({ url, width, height, onStateChange }: OverviewImageProps) {
  const map = useMap();

  useEffect(() => {
    const bounds: LatLngBoundsLiteral = imageBounds({ width, height });
    const isVector = new URL(url, document.baseURI).pathname.endsWith('.svg');
    // In the tile pane, under the tiles: Leaflet puts image overlays above tiles otherwise.
    const overlay = new StretchedImageOverlay(url, bounds, {
      pane: 'tilePane',
      zIndex: 1,
      className: isVector ? '' : 'stretched-image',
      isRedrawn: isVector,
    });
    onStateChange(LoadState.Loading);
    overlay.on('load', () => onStateChange(LoadState.Ready));
    overlay.on('error', () => onStateChange(LoadState.Failed));
    overlay.addTo(map);
    return () => {
      // In this order: removing it needs Leaflet's own listeners.
      overlay.remove();
      overlay.off();
    };
  }, [map, url, width, height, onStateChange]);

  return null;
}
