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
    let isGone = false;
    // A loaded picture still has to be unpacked before it can be seen.
    overlay.on('load', () => {
      const show = () => {
        if (!isGone) onStateChange(LoadState.Ready);
      };
      // One that is loaded can be shown, even if this fails: then the browser unpacks it when it paints.
      overlay.getElement()?.decode().then(show, show);
    });
    overlay.on('error', () => onStateChange(LoadState.Failed));
    overlay.addTo(map);
    return () => {
      isGone = true;
      // In this order: removing it needs Leaflet's own listeners.
      overlay.remove();
      overlay.off();
    };
  }, [map, url, width, height, onStateChange]);

  return null;
}
