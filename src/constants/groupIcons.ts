import { MarkerGroup } from '../enums/MarkerGroup';

/**
 * Simple shape for each group, used in the legend. Drawn for this project on a 24 by 24 grid,
 * like `TYPE_ICONS`. The map shows them only on badges that stand for several types; see `groupedMarkers`.
 */
export const GROUP_ICONS: Record<MarkerGroup, string> = {
  [MarkerGroup.Shelter]: 'M4 11l8-6 8 6v9H4Z',
  [MarkerGroup.Crafting]: 'M4 8h16v4H4ZM8 12v8M16 12v8',
  [MarkerGroup.Loot]: 'M12 3l8 9-8 9-8-9Z',
  [MarkerGroup.Items]: 'M8 7V5a4 4 0 0 1 8 0v2M5 7h14v14H5ZM5 12h14M10 12v3h4v-3',
  [MarkerGroup.Resources]: 'M12 3l7 13H5ZM12 16v5',
  [MarkerGroup.Wildlife]: 'M7 20c0-4 2-7 5-7s5 3 5 7ZM6 10h.01M18 10h.01M10 6h.01M14 6h.01',
  [MarkerGroup.Travel]: 'M4 12h15M13 6l6 6-6 6',
  [MarkerGroup.Discovery]: 'M12 3l2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6Z',
};
