import { expect, test } from 'vitest';
import { Locale } from '../enums/Locale';
import { allInteriors, allLoot, allRegions } from './allFiles';
import itemNames from './itemNames.json';
import type { Marker } from './schema';

const dictionaries = import.meta.glob<Record<string, string>>('./names/*.json', {
  eager: true,
  import: 'default',
});

/** What the game calls the things in a save that are nothing. */
const notNames = ['NULL'];

const namesOfMarker = ({ name, expansionName, leadsTo, opens, layouts }: Marker) => [
  name,
  ...(expansionName ? [expansionName] : []),
  ...(leadsTo ?? []).flatMap((region) => [region.name, ...region.through]),
  ...(opens?.name ? [opens.name] : []),
  ...(layouts ?? []).map((layout) => layout.name),
];

const allNames = new Set([
  ...allRegions.flatMap(({ name, places, markers }) => [
    name,
    ...places.map((place) => place.name),
    ...markers.flatMap(namesOfMarker),
  ]),
  ...allInteriors.flatMap(({ floors }) =>
    floors.flatMap(({ markers }) => markers.flatMap(namesOfMarker)),
  ),
  ...Object.values(allLoot).flatMap(({ items }) => items.map(({ name }) => name)),
  ...Object.values(itemNames),
]);
notNames.forEach((name) => allNames.delete(name));

test.each(Object.values(Locale).filter((locale) => locale !== Locale.English))(
  'every name on the maps has a translation: %s',
  (locale) => {
    const names = dictionaries[`./names/${locale}.json`] ?? {};
    expect([...allNames].filter((name) => !names[name])).toEqual([]);
  },
);
