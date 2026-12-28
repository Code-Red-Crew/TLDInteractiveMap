export interface Point {
  x: number;
  y: number;
}

/** What part of a flat map is seen: the spot in the middle, in Leaflet's coordinates, and the zoom. */
export interface MapPosition {
  center: { lat: number; lng: number };
  zoom: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Circle extends Point {
  radius: number;
}

/** Sides of a box on the screen, as `getBoundingClientRect` gives them. */
export interface Edges {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
