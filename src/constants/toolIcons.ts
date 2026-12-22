/** Icons of the buttons on the map, on a 24 by 24 grid. Drawn for this project. */
export const TOOL_ICONS = {
  addMarker: 'M12 4v16M4 12h16',
  drawRoute: 'M3 19c5-1 4-9 9-9s4 7 9 4',
  markArea: 'M12 4a8 8 0 1 0 .01 0',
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
