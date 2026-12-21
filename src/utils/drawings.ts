import type { Area, Route } from '../data/progress';
import type { DrawingColor } from '../enums/DrawingColor';
import { createOwnList } from './ownList';

export const ownRoutes = createOwnList<Route>({
  shared: ({ sharedRoutes }) => sharedRoutes,
  ofRun: ({ routes }) => routes,
  changeShared: (sharedRoutes) => ({ sharedRoutes }),
  changeRun: (routes) => ({ routes }),
});

export const ownAreas = createOwnList<Area>({
  shared: ({ sharedAreas }) => sharedAreas,
  ofRun: ({ areas }) => areas,
  changeShared: (sharedAreas) => ({ sharedAreas }),
  changeRun: (areas) => ({ areas }),
});

/** Id of the SVG pattern that hatches the inside of an area of this colour. */
export const hatchPatternId = (color: DrawingColor) => `area-hatch-${color}`;
