import { DomUtil, ImageOverlay, type LeafletEventHandlerFn } from 'leaflet';

/** Leaflet's image layer, stretched while the zoom changes and given its new size only when it stops. */
export class StretchedImageOverlay extends ImageOverlay {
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
