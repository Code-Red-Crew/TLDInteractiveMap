import { WallView } from '../enums/WallView';

/** Icons of the buttons on the map, on a 24 by 24 grid. Drawn for this project. */
export const TOOL_ICONS = {
  addMarker: 'M12 4v16M4 12h16',
  drawRoute: 'M3 19c5-1 4-9 9-9s4 7 9 4',
  markArea: 'M12 4a8 8 0 1 0 .01 0',
  /** A block of land, seen from a corner. */
  terrain: 'M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8',
  /** A sheet of map. */
  flatMap: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  topView: 'M12 3v11M8 10l4 4 4-4M4 20h16',
  fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  gear: 'M19 10.3L21.7 10.5V13.5L19 13.7L18.2 15.7L19.9 17.8L17.8 19.9L15.7 18.2L13.7 19L13.5 21.7H10.5L10.3 19L8.3 18.2L6.2 19.9L4.1 17.8L5.8 15.7L5 13.7L2.3 13.5V10.5L5 10.3L5.8 8.3L4.1 6.2L6.2 4.1L8.3 5.8L10.3 5L10.5 2.3H13.5L13.7 5L15.7 5.8L17.8 4.1L19.9 6.2L18.2 8.3zM12 9a3 3 0 1 0 .01 0z',
  zoomIn: 'M12 5v14M5 12h14',
  zoomOut: 'M5 12h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
  north: 'M12 3l4 9-4 9-4-9zM8 12h8',
  /** Points to the top of a plan, which is not north. */
  planTop: 'M12 20V4M5 11l7-7 7 7',
  turnLeft: 'M5 13a7 7 0 1 0 7-7H9M12 3L9 6l3 3',
  turnRight: 'M19 13a7 7 0 1 1-7-7h3M12 3l3 3-3 3',
  back: 'M20 12H5M11 6l-6 6 6 6',
  stairsUp: 'M3 20h5v-5h5v-5h5V5h3M5 9l4-4M5 5h4v4',
  stairsDown: 'M3 5h5v5h5v5h5v5h3M15 5l4 4M19 5v4h-4',
} as const;

/** Two walls of a room, seen from a corner: both high, the near one low, both low. */
export const WALL_ICONS: Record<WallView, string> = {
  [WallView.Full]: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  [WallView.Auto]: 'M3 14V6l9-3 9 3v8M12 3v7M3 14l9 4 9-4M3 14v3l9 4 9-4v-3M12 18v3',
  [WallView.Low]: 'M3 13l9-4 9 4-9 4zM3 13v3l9 4 9-4v-3M12 17v3',
};
