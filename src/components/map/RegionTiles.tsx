import {
  Point,
  TileLayer,
  type Coords,
  type DoneCallback,
  type LatLng,
  type LeafletEventHandlerFn,
  type Map as LeafletMap,
  type TileLayerOptions,
  type ZoomAnimEvent,
} from 'leaflet';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { TILE_STEP_TIME, TILES_MIN_ZOOM, TILES_REST_DELAY } from '../../constants/map';
import type { Size } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';
import { tileBackground, tileSrc, type TileGrid } from '../../utils/tiles';

/**
 * Leaflet's tile layer, with the tile files named by column and row from the top-left. Until the map
 * has been at rest for a moment, it only stretches and moves the tiles that are there. Then it loads or sharpens
 * one after another, and stops when the map moves again. Leaflet's own options for this do not hold back a zoom
 * that glides.
 */
class GridTileLayer extends TileLayer {
  private readonly grid: TileGrid;
  private readonly baseUrl: string;
  /** Until the next tile is loaded or drawn sharply. */
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(grid: TileGrid, baseUrl: string, options: TileLayerOptions) {
    super('', options);
    this.grid = grid;
    this.baseUrl = baseUrl;
  }

  override getEvents(): Record<string, LeafletEventHandlerFn> {
    const stretchTo = (center: LatLng, zoom: number) => {
      // Read by the CSS that keeps the browser from drawing the tiles sharply at each size.
      for (const { el } of Object.values(this._tiles)) el.classList.remove('is-sharp');
      this._setZoomTransforms(center, zoom);
    };
    const stretch = () => stretchTo(this._map.getCenter(), this._map.getZoom());
    return {
      ...super.getEvents?.(),
      viewreset: stretch,
      zoom: stretch,
      zoomanim: (event) => {
        const { center, zoom } = event as ZoomAnimEvent;
        stretchTo(center, zoom);
      },
      movestart: () => clearTimeout(this.timer),
      moveend: () => {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          this._resetView();
          this.sharpenNext();
        }, TILES_REST_DELAY);
      },
    };
  }

  override onAdd(map: LeafletMap): this {
    super.onAdd(map);
    this.sharpenNext();
    return this;
  }

  override onRemove(map: LeafletMap): this {
    clearTimeout(this.timer);
    return super.onRemove(map);
  }

  override getTileUrl(coords: Coords): string {
    return this.baseUrl + tileSrc(this.grid, coords);
  }

  override createTile(coords: Coords, done: DoneCallback): HTMLElement {
    const tile = document.createElement('img');
    tile.alt = '';
    tile.onload = () => done(undefined, tile);
    tile.onerror = () => done(new Error(`The tile ${this.getTileUrl(coords)} did not load`), tile);
    Object.assign(tile.style, tileBackground(this.grid, coords));
    return tile;
  }

  /** Loads the tile closest to the middle of the view, or draws it sharply if it is there, and goes on with the next. */
  private sharpenNext() {
    const { lat, lng } = this._map.getCenter();
    const { x: width, y: height } = this.getTileSize();
    const distance = ({ x, y }: Coords) =>
      Math.hypot(x + 0.5 - lng / width, y + 0.5 + lat / height);
    const [next] = Object.values(this._tiles)
      .filter(({ el }) => !el.classList.contains('is-sharp'))
      .toSorted((a, b) => distance(a.coords) - distance(b.coords));
    if (!next) return;
    const { el, coords } = next;
    if (!el.hasAttribute('src')) el.setAttribute('src', this.getTileUrl(coords));
    el.classList.add('is-sharp');
    this.timer = setTimeout(() => this.sharpenNext(), TILE_STEP_TIME);
  }
}

interface RegionTilesProps extends Size {
  grid: TileGrid;
  // Keep this the same between renders, or the tiles load again.
  onLoadingChange: (isLoading: boolean) => void;
}

/**
 * The map as tiles. They exist at one size only (zoom 0); Leaflet scales them for other zooms, and the
 * browser redraws each SVG tile sharply at its new size.
 */
export function RegionTiles({ grid, width, height, onLoadingChange }: RegionTilesProps) {
  const map = useMap();

  useEffect(() => {
    const layer = new GridTileLayer(grid, import.meta.env.BASE_URL, {
      // A map that is wider than high has tiles of that shape.
      tileSize: new Point(width / grid.count, height / grid.count),
      // Zoomed further out the whole image is sharp enough; Leaflet then hides the tiles but keeps the layer.
      minZoom: TILES_MIN_ZOOM,
      minNativeZoom: 0,
      maxNativeZoom: 0,
      // Not while the map is dragged.
      updateWhenIdle: true,
      // Above the whole image, which shares the tile pane, also when that is replaced while the tiles are there.
      zIndex: 2,
      bounds: imageBounds({ width, height }),
      noWrap: true,
      // Styled like the whole image, so the map brightness setting dims the tiles too.
      className: 'region-tiles',
    });
    // Leaflet never reports the end of loading for tiles that were dropped by zooming out past them.
    const report = () => {
      const areShown = Math.round(map.getZoom()) >= TILES_MIN_ZOOM;
      onLoadingChange(areShown && layer.isLoading());
    };
    layer.on('loading load', report);
    map.on('zoomend', report);
    layer.addTo(map);
    return () => {
      map.off('zoomend', report);
      onLoadingChange(false);
      // In this order: removing it needs Leaflet's own listeners.
      layer.remove();
      layer.off();
    };
  }, [map, grid, width, height, onLoadingChange]);

  return null;
}
