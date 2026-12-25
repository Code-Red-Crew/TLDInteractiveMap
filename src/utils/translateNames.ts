import type { Fact } from '../data/factSchema';
import type { Interior } from '../data/interiorSchema';
import type { LootList } from '../data/lootSchema';
import type { RegionData, RegionSummary } from '../data/regions';
import type { SaveLinks } from '../data/saveLinksSchema';
import type { Connection, Marker, Region } from '../data/schema';
import type { IndexedMarker, SearchIndex } from '../data/searchIndex';

/** Gives the name in the player's language for an English one. */
type NameOf = (name: string) => string;
type Named = Readonly<{ name: string }>;

const renamed = <T extends Named>(one: T, nameOf: NameOf): T => ({
  ...one,
  name: nameOf(one.name),
});

const renamedAll = <T extends Named>(list: readonly T[], nameOf: NameOf): T[] =>
  list.map((one) => renamed(one, nameOf));

const translateConnections = (connections: readonly Connection[], nameOf: NameOf) =>
  connections.map((one) => ({ ...renamed(one, nameOf), through: one.through.map(nameOf) }));

const translateFact = <T extends Fact>(fact: T, nameOf: NameOf): T => ({
  ...fact,
  ...('name' in fact && { name: nameOf(fact.name) }),
  ...('items' in fact && { items: renamedAll(fact.items, nameOf) }),
  ...('facts' in fact && { facts: fact.facts.map((one) => translateFact(one, nameOf)) }),
});

const translateIndexedMarker = <T extends Pick<IndexedMarker, 'name' | 'expansionName' | 'facts'>>(
  marker: T,
  nameOf: NameOf,
): T => ({
  ...renamed(marker, nameOf),
  ...(marker.facts && { facts: marker.facts.map((fact) => translateFact(fact, nameOf)) }),
  ...(marker.expansionName && { expansionName: nameOf(marker.expansionName) }),
});

const translateMarker = (marker: Marker, nameOf: NameOf): Marker => ({
  ...translateIndexedMarker(marker, nameOf),
  ...(marker.leadsTo && { leadsTo: translateConnections(marker.leadsTo, nameOf) }),
  ...(marker.opens?.name && { opens: { ...marker.opens, name: nameOf(marker.opens.name) } }),
  ...(marker.layouts && { layouts: renamedAll(marker.layouts, nameOf) }),
});

const translateRegion = (region: Region, nameOf: NameOf): Region => ({
  ...renamed(region, nameOf),
  places: renamedAll(region.places, nameOf),
  markers: region.markers.map((marker) => translateMarker(marker, nameOf)),
});

const translateInterior = (interior: Interior, nameOf: NameOf): Interior => ({
  ...interior,
  floors: interior.floors.map((floor) => ({
    ...floor,
    markers: floor.markers.map((marker) => translateMarker(marker, nameOf)),
  })),
});

const translateLoot = <T extends Pick<LootList, 'items'>>(
  lists: Readonly<Record<string, T>>,
  nameOf: NameOf,
): Record<string, T> =>
  Object.fromEntries(
    Object.entries(lists).map(([id, list]) => [
      id,
      { ...list, items: renamedAll(list.items, nameOf) },
    ]),
  );

export const translateSummary = (summary: RegionSummary, nameOf: NameOf): RegionSummary => ({
  ...renamed(summary, nameOf),
  exits: summary.exits.map((exit) => ({
    ...renamed(exit, nameOf),
    leadsTo: translateConnections(exit.leadsTo, nameOf),
  })),
});

export const translateRegionData = (data: RegionData, nameOf: NameOf): RegionData => ({
  region: translateRegion(data.region, nameOf),
  interiors: data.interiors.map((interior) => translateInterior(interior, nameOf)),
  loot: translateLoot(data.loot, nameOf),
});

export const translateSaveLinks = (links: SaveLinks, nameOf: NameOf): SaveLinks => ({
  ...links,
  itemNames: Object.fromEntries(
    Object.entries(links.itemNames).map(([item, name]) => [item, nameOf(name)]),
  ),
});

export const translateSearchIndex = (index: SearchIndex, nameOf: NameOf): SearchIndex => ({
  regions: index.regions.map((region) => ({
    ...renamed(region, nameOf),
    places: renamedAll(region.places, nameOf),
    markers: region.markers.map((marker) => translateIndexedMarker(marker, nameOf)),
  })),
  interiors: index.interiors.map((interior) => ({
    ...interior,
    floors: interior.floors.map((floor) => ({
      ...floor,
      markers: floor.markers.map((marker) => translateIndexedMarker(marker, nameOf)),
    })),
  })),
  loot: translateLoot(index.loot, nameOf),
});
