import { MarkerCategory } from '../enums/MarkerCategory';

export const en = {
  app: {
    title: 'TLD Interactive Map',
    disclaimer: 'Unofficial fan project. Not affiliated with or endorsed by Hinterland Studio.',
    noRegions: 'No regions available.',
  },
  sidebar: {
    region: 'Region',
    markers: 'Markers',
  },
  categories: {
    [MarkerCategory.Shelter]: 'Shelter',
    [MarkerCategory.Resource]: 'Resource',
    [MarkerCategory.Wildlife]: 'Wildlife',
    [MarkerCategory.Transition]: 'Region transition',
  } satisfies Record<MarkerCategory, string>,
};
