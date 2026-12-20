import { MarkerCategory } from '../enums/MarkerCategory';

/** All categories, in the order they are listed in the sidebar. */
export const MARKER_CATEGORIES = Object.values(MarkerCategory);

export const CATEGORY_COLORS: Record<MarkerCategory, string> = {
  [MarkerCategory.Shelter]: '#f2b84b',
  [MarkerCategory.Resource]: '#6fc28b',
  [MarkerCategory.Wildlife]: '#e2725b',
  [MarkerCategory.Transition]: '#6ea8e0',
};

export const MARKER_RADIUS = 8;

export const MARKER_STYLE = { color: '#10161c', weight: 2, fillOpacity: 1 };
