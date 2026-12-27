import { SURVIVAL_MODES } from '../constants/modes';
import type { FactItem } from '../data/factSchema';
import { Expansion } from '../enums/Expansion';
import { FactKind } from '../enums/FactKind';
import { FloorKind } from '../enums/FloorKind';
import type { Locale } from '../enums/Locale';
import { OfflineState } from '../enums/OfflineState';
import type { SurvivalMode } from '../enums/SurvivalMode';
import { fillText as fill } from '../utils/fillText';
import { pluralFor, type PluralForms } from '../utils/plural';
import type { TextResources } from '.';
import { bulletList, megabytes, percentRange, twoDigits } from './formats';
import type words from './words/uk.json';

/** The words of a language: a file in `words`. Those of Ukrainian define what every language needs. */
export type Words = Omit<typeof words, 'counted'> & {
  /** Things with a number before them. */
  counted: Record<keyof (typeof words)['counted'], PluralForms>;
};

type CountText = Parameters<TextResources['marker']['chance']>[0];

/**
 * The texts of a language other than English, from its words. Names of places and things come from the game and cannot be
 * put in another case, so the words keep them apart from the sentence: after a colon or in quotation marks.
 */
export function createTexts(locale: Locale, words: Words): TextResources {
  const plural = pluralFor(locale);
  // Made once: the search puts thousands of numbers into words for every letter typed.
  const numbers = new Intl.NumberFormat(locale);

  const counted = (what: keyof Words['counted'], count: number) =>
    fill(plural(count, words.counted[what]), { count: numbers.format(count) });

  const withModes = (value: string | number, modes: readonly string[]) =>
    modes.length > 0 ? `${value} (${modes.join(', ')})` : String(value);
  const percentList = (percents: CountText) =>
    percents.map(({ count, modes }) => withModes(`${count}%`, modes)).join('; ');
  const countList = (counts: CountText) =>
    counts.map(({ count, modes }) => withModes(count, modes)).join(', ');
  const unknownModes = (modes: readonly string[]) =>
    modes.length > 0 ? ` ${fill(words.marker.unknownModes, { modes: modes.join(', ') })}` : '';

  const modeNames = (modes: readonly SurvivalMode[]) => modes.map((mode) => words.modes[mode]);
  const countsInModes = (counts: readonly { count: number; modes: readonly SurvivalMode[] }[]) =>
    counts.map(({ count, modes }) => withModes(count, modeNames(modes))).join('; ');

  /** "2", or "1–3" */
  const range = ([low, high]: readonly [number, number]) =>
    (low === high ? [low] : [low, high]).map((value) => numbers.format(value)).join('–');

  /** The number comes after the name, which cannot be put in the plural. */
  const itemList = (items: readonly FactItem[]) =>
    items
      .map(({ name, count = 1, modes }) => {
        const only = modes && fill(words.facts.onlyIn, { modes: modeNames(modes).join(', ') });
        return `${name}${count > 1 ? ` × ${count}` : ''}${only ? ` (${only})` : ''}`;
      })
      .join(', ');

  const inside = (building: string) => fill(words.search.inside, { building });
  const level = (number: number) => fill(words.interior.level, { number });

  return {
    ...words,
    pages: {
      ...words.pages,
      region: (region, markerCount) => ({
        title: fill(words.pages.region.title, { region }),
        description: fill(words.pages.region.description, {
          region,
          markers: counted('markers', markerCount),
        }),
      }),
      regionLink: (region) => fill(words.pages.regionLink, { region }),
      places: (names) => fill(words.pages.places, { names: names.join(', ') }),
    },
    map: {
      ...words.map,
      markerCount: (count) => fill(words.map.markerCount, { markers: counted('markers', count) }),
      markerGroup: (type, count) => fill(words.map.markerGroup, { type, count }),
    },
    sidebar: {
      ...words.sidebar,
      count: (found, total) => (total === 0 ? '0' : `${found}/${total}`),
      showExpansion: (name) => fill(words.sidebar.showExpansion, { name }),
      showTypes: (group) => fill(words.sidebar.showTypes, { group }),
      toggleSection: (title) => fill(words.sidebar.toggleSection, { title }),
    },
    connections: {
      ...words.connections,
      exits: (count) => counted('exits', count),
      open: (region) => fill(words.connections.open, { region }),
      noMap: (region) => fill(words.connections.noMap, { region }),
      through: (passages) => fill(words.connections.through, { names: passages.join(', ') }),
    },
    search: {
      ...words.search,
      resultDetail: (type, region) => `${type}, ${region}`,
      itemDetail: (count, region) =>
        fill(words.search.itemDetail, { containers: counted('containers', count), region }),
      containerDetail: (item, chance, where, isMaybe) =>
        [`${item} ${chance}`, ...where, ...(isMaybe ? [words.search.maybe] : [])].join(', '),
      inside,
      indoorDetail: (type, building, region) => `${type}, ${inside(building)}, ${region}`,
    },
    highlight: {
      containers: (item, count, known = 0) => {
        const { noContainers, canHold, inSave, inSaveAndMore } = words.highlight;
        if (count === 0) return fill(noContainers, { item });
        if (known === 0) return fill(canHold, { item, containers: counted('containers', count) });
        const others = count - known;
        const values = { item, containers: counted('containers', known) };
        return others === 0 ? fill(inSave, values) : fill(inSaveAndMore, { ...values, others });
      },
      group: (name, count, spots) =>
        fill(words.highlight.group, { name, markers: counted('markers', count), spots }),
      clear: words.highlight.clear,
    },
    runs: {
      ...words.runs,
      mode: (mode) => `/ ${mode}`,
      summary: (mode, found, hasSave) =>
        fill(hasSave ? words.runs.summaryWithSave : words.runs.summary, { mode, found }),
      openNamed: (name) => fill(words.runs.openNamed, { name }),
      editNamed: (name) => fill(words.runs.editNamed, { name }),
      deleteNamed: (name) => fill(words.runs.deleteNamed, { name }),
      confirmDelete: (name) => fill(words.runs.confirmDelete, { name }),
    },
    saveRun: {
      ...words.saveRun,
      save: (name, file) =>
        name && file
          ? fill(words.saveRun.saveWithFile, { name, file })
          : fill(words.saveRun.save, { name: name || file }),
      hint: (save) => fill(words.saveRun.hint, { save }),
      question: (save) => fill(words.saveRun.question, { save }),
      switchTo: (run) => fill(words.saveRun.switchTo, { run }),
    },
    editor: {
      ...words.editor,
      typeOption: (group, type) => `${group}: ${type}`,
      noteFor: (marker) => fill(words.editor.noteFor, { marker }),
      confirmDelete: (name) => fill(words.editor.confirmDelete, { name }),
    },
    drawings: {
      ...words.drawings,
      edit: words.runs.edit,
      editNamed: (name) => fill(words.runs.editNamed, { name }),
    },
    routes: {
      ...words.routes,
      drawHint: (count) =>
        count === 0 ? words.routes.drawFirst : fill(words.routes.drawHint, { count }),
    },
    share: {
      ...words.share,
      receivedFor: (region) => fill(words.share.receivedFor, { region }),
      addTo: (run) => fill(words.share.addTo, { run }),
    },
    offlineMaps: {
      ...words.offlineMaps,
      summary: (saved, total) => fill(words.offlineMaps.summary, { saved, total }),
      saveAll: (bytes) => fill(words.offlineMaps.saveAll, { size: megabytes(locale, bytes) }),
      save: words.runs.save,
      saveNamed: (name) => fill(words.offlineMaps.saveNamed, { name }),
      remove: words.runs.delete,
      removeNamed: (name) => fill(words.runs.deleteNamed, { name }),
      states: {
        [OfflineState.NotSaved]: (bytes) => megabytes(locale, bytes),
        [OfflineState.Saving]: (bytes, part) =>
          fill(words.offlineMaps.states.saving, {
            percent: Math.floor(part * 100),
            size: megabytes(locale, bytes),
          }),
        [OfflineState.Saved]: (bytes) =>
          fill(words.offlineMaps.states.saved, { size: megabytes(locale, bytes) }),
        [OfflineState.Failed]: () => words.offlineMaps.states.failed,
      },
    },
    feedback: {
      ...words.feedback,
      place: (names) => fill(words.feedback.place, { names: names.join(', ') }),
    },
    donation: {
      ...words.donation,
      accepted: (coins, networks) =>
        fill(words.donation.accepted, { coins: coins.join(', '), networks: networks.join(', ') }),
    },
    save: {
      ...words.save,
      savedAt: (time) =>
        fill(words.save.savedAt, {
          time: time.toLocaleString(locale, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          }),
        }),
      file: (name) => fill(words.save.file, { name }),
      name: (name, mode) => [name, mode].filter(Boolean).join(', '),
      counts: (here, missing) => fill(words.save.counts, { here, missing }),
      onlyInside: (region, here, missing) => fill(words.save.onlyInside, { region, here, missing }),
      notVisited: (region) => fill(words.save.notVisited, { region }),
      markEmpty: (count) => fill(words.save.markEmpty, { count }),
      layout: (name, wasInside) =>
        fill(wasInside ? words.save.layout : words.save.layoutNotInside, { name }),
      lies: (items) => `${words.save.lies}\n${bulletList(items)}`,
      searched: (items) =>
        items.length > 0
          ? `${words.save.searched}\n${bulletList(items)}`
          : words.save.searchedAndEmpty,
      unsearched: (items) =>
        items.length > 0
          ? `${words.save.unsearched}\n${bulletList(items)}`
          : words.save.unsearchedAndEmpty,
      itemCount: (name, count) => (count > 1 ? `${name} × ${count}` : name),
    },
    backup: {
      ...words.backup,
      imported: (count) => fill(words.backup.imported, { count }),
    },
    found: {
      ...words.found,
      progress: (found, total) => fill(words.found.progress, { found, total }),
      bigCount: twoDigits,
      ofTotal: (total) => fill(words.found.ofTotal, { total }),
      shortCount: (found, total) => `${twoDigits(found)}/${total}`,
      confirmReset: (place) => fill(words.found.confirmReset, { place }),
    },
    marker: {
      ...words.marker,
      note: (note) => fill(words.marker.note, { note }),
      kind: (group, type) => `${group} · ${type}`,
      chance: (percents) => fill(words.marker.chance, { percents: percentList(percents) }),
      onlyWithExpansion: (name) => fill(words.marker.onlyWithExpansion, { name }),
      onlyInModes: (modes) => fill(words.marker.onlyInModes, { modes: modes.join(', ') }),
      climb: (height, ledges) =>
        ledges > 0
          ? fill(words.marker.climbWithLedges, { height, ledges: counted('ledges', ledges) })
          : fill(words.marker.climb, { height }),
      climbBottom: (name) => fill(words.marker.climbBottom, { name }),
      randomSpots: (counts, of, unknown) =>
        fill(words.marker.randomSpots, { of, counts: countList(counts) }) + unknownModes(unknown),
      randomLayouts: (counts, of, within, unknown) =>
        fill(words.marker.randomLayouts, { of, within, counts: countList(counts) }) +
        unknownModes(unknown),
    },
    facts: {
      [FactKind.Note]: ({ note }) => words.notes[note],
      [FactKind.Gives]: ({ items, needsTool }) =>
        `${fill(words.facts.gives, { items: itemList(items) })}${needsTool ? ` ${words.facts.needsTool}` : ''}`,
      [FactKind.SomeOf]: ({ count, items }) =>
        fill(words.facts.someOf, { count: range(count), items: itemList(items) }),
      [FactKind.Holds]: ({ items, modes = [] }) =>
        fill(words.facts.holds, { items: withModes(itemList(items), modeNames(modes)) }),
      [FactKind.Scatter]: ({ count, radius = 0, length, days }) => {
        const back = days ? fill(words.facts.back, { days: range(days) }) : words.facts.neverBack;
        const spot =
          length === undefined
            ? fill(words.facts.scatterAround, {
                count: range(count),
                radius: numbers.format(radius),
              })
            : fill(words.facts.scatterAlong, { count: range(count), length });
        return `${spot} ${back}`;
      },
      [FactKind.Spots]: ({ count }) => fill(words.facts.spots, { count }),
      [FactKind.Pile]: ({ count, upTo }) =>
        fill(upTo ? words.facts.pileUpTo : words.facts.pile, { count }),
      [FactKind.Animals]: ({ radius, most }) => {
        const [first, ...others] = most;
        const spot =
          radius === undefined
            ? words.facts.spawnPoint
            : fill(words.facts.spawnArea, { radius: numbers.format(radius) });
        const numbersAtOnce =
          first && others.length === 0
            ? fill(words.facts.mostAtOnce, { count: first.count })
            : fill(words.facts.mostByMode, { counts: countsInModes(most) });
        return `${spot} ${numbersAtOnce}`;
      },
      [FactKind.Territory]: ({ level, days }) => {
        const byMode = SURVIVAL_MODES.map((mode) =>
          withModes(range(days[mode]), modeNames([mode])),
        );
        const arrival = fill(words.facts.firstCougar, { days: byMode.join('; ') });
        return level === undefined
          ? arrival
          : `${fill(words.facts.threatLevel, { level })} ${arrival}`;
      },
      [FactKind.Storm]: ({ hours }) => fill(words.facts.storm, { hours }),
      [FactKind.Repair]: ({ items }) => fill(words.facts.repair, { items: itemList(items) }),
      [FactKind.Climb]: ({ height }) =>
        height === undefined ? words.facts.climb : fill(words.facts.climbHeight, { height }),
      [FactKind.Caches]: ({ counts }) => {
        const byMode = counts.map(
          ({ of, stocked, rifles, modes }) =>
            `${modeNames(modes).join(', ')}: ${fill(words.facts.cachesStocked, { stocked, of })}${
              rifles ? `, ${fill(words.facts.cachesRifles, { rifles })}` : ''
            }.`,
        );
        return [words.facts.caches, ...byMode, words.facts.cachesOthers].join(' ');
      },
      [FactKind.Start]: ({ counts }) => {
        const [first, ...others] = counts;
        if (!first || others.length > 0) {
          return fill(words.facts.startByMode, { counts: countsInModes(counts) });
        }
        return first.count === 1
          ? words.facts.startOnly
          : fill(words.facts.startOneOf, { count: first.count });
      },
      [FactKind.Part]: (name, facts) => `${name}: ${facts}`,
    },
    expansions: {
      [Expansion.FarTerritory]: 'Far Territory',
      [Expansion.IronRoad]: 'Iron Road',
    },
    loot: {
      ...words.loot,
      count: (items) => counted('items', items),
      percent: percentRange,
      empty: (percent) => fill(words.loot.empty, { percent }),
      hint: (name) => (name ? fill(words.loot.hintWithExpansion, { name }) : words.loot.hint),
    },
    interior: {
      ...words.interior,
      contents: (things, floors) =>
        floors > 1
          ? fill(words.interior.contentsOnFloors, { things, floors })
          : fill(words.interior.contents, { things }),
      label: (building) => fill(words.interior.label, { building }),
      back: (region) => fill(words.interior.back, { region }),
      stairsTo: (floor) => fill(words.interior.stairsTo, { floor }),
      metres: (length) => fill(words.interior.metres, { length }),
      foundNamed: (name) => fill(words.interior.foundNamed, { name }),
      layoutChance: (percents, onlyIn) =>
        onlyIn.length > 0
          ? `${percentList(percents)}, ${fill(words.facts.onlyIn, { modes: onlyIn.join(', ') })}`
          : percentList(percents),
      isLayout: (name) => fill(words.interior.isLayout, { name }),
      kinds: {
        ...words.interior.kinds,
        [FloorKind.Level1]: level(1),
        [FloorKind.Level2]: level(2),
        [FloorKind.Level3]: level(3),
        [FloorKind.Level4]: level(4),
        [FloorKind.Level5]: level(5),
        [FloorKind.Level6]: level(6),
      },
    },
  };
}
