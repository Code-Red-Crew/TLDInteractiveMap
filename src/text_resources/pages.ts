/**
 * What search engines and link previews show. Apart from `en.ts`, because the build reads it too.
 * `index.html` repeats the text of `home`; the build stops when they differ.
 */
export const pagesText = {
  home: {
    title: 'TLD Interactive Map – fan-made map for The Long Dark',
    description:
      'Fan-made interactive map for The Long Dark. Search and filter shelters, loot, plants and animals, look inside buildings and tick off what you have found.',
  },
  region: (name: string) => ({
    title: `${name} interactive map for The Long Dark (fan-made)`,
    description: `Fan-made interactive map of ${name} in The Long Dark. Search and filter shelters, loot, plants and animals, look inside buildings and tick off what you have found.`,
  }),
  regionLink: (name: string) => `${name} map`,
  places: (names: readonly string[]) => `Places on this map: ${names.join(', ')}.`,
};
