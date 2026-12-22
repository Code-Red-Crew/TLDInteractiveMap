/** Above the map image and its tiles (200), under everything that is drawn on the paper (400 and up). */
export const PAPER_PANE = { name: 'paper', zIndex: 250 };

/** An image without anything to see: the grain is its background, see `.paper-grain` in global.css. */
export const EMPTY_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'/%3E";
