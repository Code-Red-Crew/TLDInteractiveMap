import {
  DomUtil,
  ImageOverlay,
  type LatLngBoundsLiteral,
  type LeafletEventHandlerFn,
} from 'leaflet';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { MapImageState } from '../../enums/MapImageState';
import type { Size } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';

/** Leaflet's image layer, stretched while the zoom changes and given its new size only when it stops. */
class StretchedImageOverlay extends ImageOverlay {
  override getEvents(): Record<string, LeafletEventHandlerFn> {
    const events = super.getEvents?.() ?? {};
    const resize = events.viewreset;
    if (!resize) throw new Error('Leaflet no longer resizes its image layers this way');
    return { ...events, zoom: () => this.stretch(), zoomend: resize };
  }

  private stretch() {
    const image = this.getElement();
    if (!image) return;
    const bounds = this.getBounds();
    const corner = this._map.latLngToLayerPoint(bounds.getNorthWest());
    const width = this._map.latLngToLayerPoint(bounds.getNorthEast()).x - corner.x;
    DomUtil.setTransform(image, corner, width / image.offsetWidth);
  }
}

interface OverviewImageProps extends Size {
  url: string;
  // Keep this the same between renders, or the image loads again.
  onStateChange: (state: MapImageState) => void;
}

/** The whole map as one image. */
export function OverviewImage({ url, width, height, onStateChange }: OverviewImageProps) {
  const map = useMap();

  useEffect(() => {
    const bounds: LatLngBoundsLiteral = imageBounds({ width, height });
    // In the tile pane, under the tiles: Leaflet puts image overlays above tiles otherwise.
    const overlay = new StretchedImageOverlay(url, bounds, { pane: 'tilePane' });
    onStateChange(MapImageState.Loading);
    overlay.on('load', () => onStateChange(MapImageState.Ready));
    overlay.on('error', () => onStateChange(MapImageState.Failed));
    overlay.addTo(map);
    return () => {
      // In this order: removing it needs Leaflet's own listeners.
      overlay.remove();
      overlay.off();
    };
  }, [map, url, width, height, onStateChange]);

  return null;
}
