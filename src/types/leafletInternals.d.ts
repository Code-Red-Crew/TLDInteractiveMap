import 'leaflet';

/**
 * Leaflet internals that turning the map (`MapRotation`, `MapOverlay`, `MarkerPopup`), the marker canvas (`MarkerLayer`)
 * gliding zooms (`glideZoom`), images that stretch (`StretchedImageOverlay`) and tiles that wait until the map stands still (`RegionTiles`) need. Leaflet has no public way to do this; checked against Leaflet 1.9.
 */
declare module 'leaflet' {
  interface Draggable {
    /** Position of the dragged element when the drag started, and where it goes next. */
    _startPos: Point;
    _newPos: Point;
    /** On-screen size of the element's parent against its layout size; Leaflet divides pointer moves by it. */
    _parentScale: Point;
  }

  interface Handler {
    /** Only on `map.dragging`. */
    _draggable?: Draggable;
    /** Only on `map.keyboard`: how far each arrow key moves the view, by key code. */
    _panKeys?: Record<string, [number, number]>;
    /** Only on `map.dragging`: whether the last press moved the map. */
    moved(): boolean;
    /** Only on `map.dragging`: whether the player is moving the map now. */
    moving(): boolean;
  }

  interface Map {
    /** Holds the controls of all corners. */
    _controlContainer?: HTMLElement;
    /** Shows another view and tells the layers, without an animation or the events around a move. */
    _move(center: LatLng, zoom: number): this;
    /** While true, the end of a move does not bring the map back inside its `maxBounds`. */
    _enforcingBounds?: boolean;
    /** The nearest center that keeps the view inside the bounds. */
    _limitCenter(center: LatLng, zoom: number, bounds: LatLngBounds): LatLng;
    /** Where an area will be in the panes when the map shows another view. */
    _latLngBoundsToNewLayerBounds(area: LatLngBounds, zoom: number, center: LatLng): Bounds;
  }

  interface GridLayer {
    /** Loads the tiles in view for the map's present zoom, and drops the others. */
    _resetView(): void;
    /** Stretches and moves the tiles that are there to another view, without loading any. */
    _setZoomTransforms(center: LatLng, zoom: number): void;
  }

  interface Popup {
    /** Moves the map so that the open popup is in view. */
    _adjustPan(): void;
  }
}
