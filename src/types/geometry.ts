export interface Point {
  x: number;
  y: number;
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
