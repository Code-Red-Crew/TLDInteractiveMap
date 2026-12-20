import { MarkerCategory } from '../enums/MarkerCategory';

export const en = {
  app: {
    title: 'TLD Interactive Map',
    disclaimer:
      'Fan-made map. TLD Interactive Map is an independent project and has not been authorized, sponsored, or otherwise approved by Hinterland Studio Inc.',
    trademark:
      'The Long Dark is a trademark of Hinterland Studio Inc., registered in the United States and other countries.',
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
