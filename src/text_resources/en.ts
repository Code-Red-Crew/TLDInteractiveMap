import { MarkerGroup } from '../enums/MarkerGroup';
import { MarkerType } from '../enums/MarkerType';
import { SurvivalMode } from '../enums/SurvivalMode';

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
    showTypes: (group: string) => `Show types: ${group}`,
    mode: 'Difficulty',
    allModes: 'All modes',
  },
  search: {
    label: 'Search markers',
    noResults: 'No markers found.',
    resultDetail: (type: string, region: string) => `${type}, ${region}`,
  },
  marker: {
    close: 'Close',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    linkCopyFailed: 'Could not copy. Use the address bar instead.',
    onlyInModes: (modes: string[]) => `Only in: ${modes.join(', ')}`,
  },
  groups: {
    [MarkerGroup.Shelter]: 'Shelter',
    [MarkerGroup.Crafting]: 'Crafting',
    [MarkerGroup.Loot]: 'Loot',
    [MarkerGroup.Resources]: 'Resources',
    [MarkerGroup.Wildlife]: 'Wildlife',
    [MarkerGroup.Travel]: 'Travel',
    [MarkerGroup.Discovery]: 'Discovery',
  } satisfies Record<MarkerGroup, string>,
  types: {
    [MarkerType.Building]: 'Building',
    [MarkerType.Cave]: 'Cave',
    [MarkerType.Vehicle]: 'Vehicle',
    [MarkerType.FishingHut]: 'Fishing hut',
    [MarkerType.Workbench]: 'Workbench',
    [MarkerType.Forge]: 'Forge',
    [MarkerType.MillingMachine]: 'Milling machine',
    [MarkerType.AmmunitionBench]: 'Ammunition bench',
    [MarkerType.Container]: 'Container',
    [MarkerType.Safe]: 'Safe',
    [MarkerType.HiddenCache]: 'Hidden cache',
    [MarkerType.Bunker]: 'Bunker',
    [MarkerType.Plants]: 'Plants',
    [MarkerType.Wood]: 'Wood',
    [MarkerType.Coal]: 'Coal',
    [MarkerType.FishingSpot]: 'Fishing spot',
    [MarkerType.Deer]: 'Deer',
    [MarkerType.Rabbit]: 'Rabbit',
    [MarkerType.Wolf]: 'Wolf',
    [MarkerType.Timberwolf]: 'Timberwolf',
    [MarkerType.Bear]: 'Bear',
    [MarkerType.Moose]: 'Moose',
    [MarkerType.RegionTransition]: 'Region transition',
    [MarkerType.RopeClimb]: 'Rope climb',
    [MarkerType.Landmark]: 'Landmark',
    [MarkerType.Collectible]: 'Collectible',
    [MarkerType.Transmitter]: 'Transmitter',
  } satisfies Record<MarkerType, string>,
  modes: {
    [SurvivalMode.Pilgrim]: 'Pilgrim',
    [SurvivalMode.Voyageur]: 'Voyageur',
    [SurvivalMode.Stalker]: 'Stalker',
    [SurvivalMode.Interloper]: 'Interloper',
    [SurvivalMode.Misery]: 'Misery',
  } satisfies Record<SurvivalMode, string>,
};
