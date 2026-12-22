/** Place names: size in screen pixels when zoomed out furthest, how much each zoom level adds, and the largest. */
export const PLACE_NAME_SIZE = { min: 16, perZoom: 4, max: 32 };

/** Room that a name takes, as parts of its size: Caveat is a narrow font. */
export const PLACE_NAME_BOX = { widthPerLetter: 0.44, height: 1 };

/** Between the routes and areas (400) and the markers (600), so a name never hides a marker. */
export const LABEL_PANE = { name: 'labels', zIndex: 450 };

/** Letters across the map and numbers down it, as on a printed map. The cells are square. */
export const GRID_LETTERS = 'ABCDEFGHIJ';
/** Length of the marks between the cells, as a part of a cell. They point away from the map. */
export const GRID_TICK_PART = 0.08;
export const GRID_TICK_STYLE = { color: '#4a443a', weight: 1.5, opacity: 1 };
