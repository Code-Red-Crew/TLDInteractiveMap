import 'leaflet';

/**
 * Leaflet internals that turning the map has to adjust (see `MapRotation` and `MarkerPopup`). Leaflet has no
 * public way to change them; checked against Leaflet 1.9.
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
  }

  interface Popup {
    /** Moves the map so that the open popup is in view. */
    _adjustPan(): void;
  }
}
