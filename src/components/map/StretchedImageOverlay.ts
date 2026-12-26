import {
  DomUtil,
  ImageOverlay,
  type Bounds,
  type ImageOverlayOptions,
  type LatLng,
  type LatLngBoundsExpression,
  type LeafletEventHandlerFn,
  type Map as LeafletMap,
  type ZoomAnimEvent,
} from 'leaflet';

interface StretchedImageOptions extends ImageOverlayOptions {
  /**
   * Draws the image again for its new size when a zoom ends: a vector drawing, to be sharp, or a texture that
   * repeats at its own size. A photo or painting stays stretched, as drawing it again takes many frames.
   */
  isRedrawn?: boolean;
}

/** Leaflet's image layer, stretched while the zoom changes. */
export class StretchedImageOverlay extends ImageOverlay {
  private readonly isRedrawn: boolean;

  constructor(
    url: string,
    bounds: LatLngBoundsExpression,
    { isRedrawn = false, ...options }: StretchedImageOptions,
  ) {
    super(url, bounds, options);
    this.isRedrawn = isRedrawn;
  }

  override onAdd(map: LeafletMap): this {
    super.onAdd(map);
    const image = this.getElement();
    if (image && !this.isRedrawn) {
      // The size at zoom 0 has no fractions, which would be off by many pixels once the image is stretched.
      const size = this.boundsAt(map.getCenter(), 0).getSize();
      image.style.width = `${size.x}px`;
      image.style.height = `${size.y}px`;
      this.stretch();
    }
    return this;
  }

  override getEvents(): Record<string, LeafletEventHandlerFn> {
    const events = super.getEvents?.() ?? {};
    const resize = events.viewreset;
    if (!resize) throw new Error('Leaflet no longer resizes its image layers this way');
    const stretch = () => this.stretch();
    const settle = this.isRedrawn ? resize : stretch;
    return {
      ...events,
      zoom: stretch,
      zoomend: settle,
      viewreset: settle,
      // Leaflet's own would expect the image to have the size of the present zoom.
      zoomanim: (event) => {
        const { center, zoom } = event as ZoomAnimEvent;
        this.stretch(center, zoom);
      },
    };
  }

  private boundsAt(center: LatLng, zoom: number): Bounds {
    return this._map._latLngBoundsToNewLayerBounds(this.getBounds(), zoom, center);
  }

  private stretch(center = this._map.getCenter(), zoom = this._map.getZoom()) {
    const image = this.getElement();
    if (!image) return;
    const bounds = this.boundsAt(center, zoom);
    // Not `offsetWidth`, which is rounded.
    const width = Number.parseFloat(image.style.width);
    DomUtil.setTransform(image, bounds.getTopLeft().round(), bounds.getSize().x / width);
  }
}
