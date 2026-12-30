import { FloorKind } from '../enums/FloorKind';
import { IconSize } from '../enums/IconSize';
import { EditorKind } from '../enums/EditorKind';
import { FilterPreset } from '../enums/FilterPreset';
import { ImportProblem } from '../enums/ImportProblem';
import { MapFeature } from '../enums/MapFeature';
import { MapBrightness } from '../enums/MapBrightness';
import { MarkerGroup } from '../enums/MarkerGroup';
import { MarkerType } from '../enums/MarkerType';
import { LoadState } from '../enums/LoadState';
import { SaveProblem } from '../enums/SaveProblem';
import { SpotState } from '../enums/SpotState';
import { DrawingColor } from '../enums/DrawingColor';
import { ShareProblem } from '../enums/ShareProblem';
import { Expansion } from '../enums/Expansion';
import { SurvivalMode } from '../enums/SurvivalMode';
import { FactKind } from '../enums/FactKind';
import { MarkerNote } from '../enums/MarkerNote';
import { SURVIVAL_MODES } from '../constants/modes';
import type { FactItem } from '../data/factSchema';
import type { FactTexts } from '../types/factTexts';
import { bulletList, percentRange, twoDigits } from './formats';
import { legalText } from './legal';
import { pagesText } from './pages';

/** A number from the game, for the modes listed (none: every mode). */
interface RandomCountText {
  count: number;
  modes: readonly string[];
}

/** "11% in Pilgrim; 22% in Misery" */
const percentList = (percents: readonly RandomCountText[]) =>
  percents
    .map(({ count, modes }) => `${count}%${modes.length > 0 ? ` in ${modes.join(', ')}` : ''}`)
    .join('; ');

const countList = (counts: readonly RandomCountText[]) =>
  counts
    .map(({ count, modes }) =>
      modes.length > 0 ? `${count} in ${modes.join(', ')}` : String(count),
    )
    .join(', ');

const unknownModes = (modes: readonly string[]) =>
  modes.length > 0 ? ` Not known for ${modes.join(', ')}.` : '';

const modeNames = {
  [SurvivalMode.Pilgrim]: 'Pilgrim',
  [SurvivalMode.Voyageur]: 'Voyageur',
  [SurvivalMode.Stalker]: 'Stalker',
  [SurvivalMode.Interloper]: 'Interloper',
  [SurvivalMode.Misery]: 'Misery',
} satisfies Record<SurvivalMode, string>;

const markerNotes = {
  [MarkerNote.Combination]: 'Opens with a combination.',
  [MarkerNote.UnsafeWater]: 'Holds water that has to be boiled or purified.',
  [MarkerNote.CheatDeath]: 'Belongs to the Cheat Death option of the game.',
  [MarkerNote.Keypad]: 'Opens a lock with a code.',
  [MarkerNote.Trader]: 'Call the trader here to swap things.',
  [MarkerNote.TradeBox]: 'Things swapped with the trader are left and picked up here.',
  [MarkerNote.AuroraScreen]: 'Its screen works during an aurora.',
  [MarkerNote.Boat]:
    'A boat to another island. To cast off, pick up Wax Cylinder 01 beside it and fill its supplies. Cure your afflictions first.',
  [MarkerNote.TaleBunker]: 'Hidden under the snow until a tale of the expansion leads to it.',
  [MarkerNote.SupplyCache]:
    'Buried in the snow. The handheld shortwave radio leads to it once a transmitter in range works.',
  [MarkerNote.Vista]: 'Vista: reveals part of the in-game map.',
  [MarkerNote.WeakIce]: 'The ice here can break under a player.',
  [MarkerNote.LargeWashedUp]: 'A place where the sea can leave something large.',
  [MarkerNote.SteamTrain]: 'The train that you can drive. It runs on water and whale oil.',
} satisfies Record<MarkerNote, string>;

const modeList = (modes: readonly SurvivalMode[]) =>
  modes.map((mode) => modeNames[mode]).join(', ');

/** "2", or "1-3" */
const range = ([low, high]: readonly [number, number]) => (low === high ? low : `${low}-${high}`);

const heldItem = ({ name, count, modes }: FactItem) =>
  `${count ? `${count} ` : ''}${name}${modes ? ` (only in ${modeList(modes)})` : ''}`;

const countInModes = ({ count, modes }: { count: number; modes: readonly SurvivalMode[] }) =>
  `${count} in ${modeList(modes)}`;

export const en = {
  pages: pagesText,
  app: {
    disclaimer: legalText.disclaimer,
    trademark: legalText.trademark,
    ownership: legalText.ownership,
    dataUse:
      'This site counts visits with Cloudflare Web Analytics, without cookies. What you add to the map is saved only in your browser.',
    legalNotice: legalText.title,
  },
  welcome: {
    title: 'Work in progress',
    message:
      'This map is still being made. You may run into bugs, slow moments or missing details. Thank you for your patience!',
    broken:
      'Some maps, interiors and 3D models may look broken, stand in the wrong place or be missing.',
    close: 'Got it',
  },
  nav: {
    label: 'Sections',
    map: 'Map',
    runs: 'Runs',
    share: 'Share',
    backup: 'Backup',
  },
  map: {
    northUp: 'North up',
    turnLeft: 'Turn map left',
    turnRight: 'Turn map right',
    // The page says the same before this file has loaded: see index.html.
    loading: 'Loading the map…',
    loadingDetails: 'Loading details…',
    loadFailed: 'The map could not be loaded. Check your connection, then reload the page.',
    markerCount: (markers: number) =>
      `${markers} ${markers === 1 ? 'marker' : 'markers'} on the map`,
    markerGroup: (type: string, markers: number) => `${type}: ${markers} here, zoom in`,
    markerKeys: 'Markers. Move between them with the arrow keys.',
  },
  terrain: {
    open: '3D map',
    close: 'Back to the flat map',
    rooms: 'Rooms in 3D',
    plan: 'Back to the flat plan',
    stairsTo: (floor: string, isUp: boolean) => `${isUp ? '↑' : '↓'} ${floor}`,
    label:
      '3D map. Move it with the arrow keys, turn and tilt it with Shift and the arrow keys, zoom with + and -.',
    hint: 'Drag to move. Turn and tilt with the right mouse button, or with two fingers.',
    hideHint: 'Hide this tip',
    inProgress: 'In progress',
    hideWarning: 'Hide this notice',
    warningMessages: [
      {
        warning:
          'We are still working on the 3D view. Some places may be unfinished, and some models or markers may be missing or in the wrong spot.',
        showInProgress: true,
      },
      {
        warning:
          "If you're having trouble optimizing the 3D map, enable hardware acceleration in your browser",
        showInProgress: false,
      },
    ],
    topView: 'Look from above or from the side',
    /** On the button that goes to the next one. By `WallView`. */
    walls: {
      full: 'Walls: all high',
      auto: 'Walls: only those in the way are low',
      low: 'Walls: all low',
    },
    fit: 'Show the whole map',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    burntIn: (within: number, of: number) =>
      `It has burnt down in ${within} of ${of} versions of this place. Each run has one, picked at random.`,
    burntAt: (modes: readonly SurvivalMode[]) => `Always burnt down on: ${modeList(modes)}.`,
    showBurnt: 'Show it burnt down',
    showStanding: 'Show it standing',
    loading: 'Building the 3D map…',
    failed:
      'The 3D map could not be shown. Your browser or graphics card may not support it. The flat map still works.',
  },
  sidebar: {
    toggle: 'Search and filters',
    hide: 'Hide sidebar',
    hideShort: 'Hide',
    showShort: 'Show',
    show: 'Show sidebar',
    showAll: 'Show all',
    hideAll: 'Hide all',
    change: 'Change',
    menu: 'Open the panel',
    showAllShort: 'all',
    hideAllShort: 'none',
    count: (found: number, total: number) => (total === 0 ? '0' : `${found}/${total}`),
    region: 'Region',
    markers: 'Legend',
    presets: 'Show only',
    presetNames: {
      [FilterPreset.ShelterAndTravel]: 'Shelter and travel',
      [FilterPreset.Loot]: 'Loot',
      [FilterPreset.Hunting]: 'Hunting',
      [FilterPreset.Gathering]: 'Gathering',
    } satisfies Record<FilterPreset, string>,
    showRandom: 'May not be there',
    showExpansion: (name: string) => `${name} expansion`,
    mapKey: 'Drawn on the map',
    mapKeySamples: {
      [MapFeature.Height]: 'Land, from low to high',
      [MapFeature.Ice]: 'Ice that holds',
      [MapFeature.WeakIce]: 'Weak ice: breaks after a few seconds',
      [MapFeature.OpenWater]: 'Open water: stay off',
      [MapFeature.ToxicWater]: 'Toxic pond',
      [MapFeature.FootBridge]: 'Foot bridge or walkway',
      [MapFeature.LogBridge]: 'Tree trunk to cross on',
      [MapFeature.Waterfall]: 'Waterfall',
      [MapFeature.WornTrail]: 'Dirt road or well-worn trail',
      [MapFeature.FaintTrail]: 'Faint trail: about where to walk',
      [MapFeature.Passage]: 'Other entrances of the open cave or mine',
    } satisfies Record<MapFeature, string>,
    ropeKey: 'Rope climbs: the arrow at the bottom points up the cliff',
    ropeInPlace: 'Rope in place',
    bringRope: 'No rope: bring your own',
    randomHint: 'The game leaves some of these out of each run. Open one to see how likely it is.',
    randomLootHint:
      'Random loot: containers, corpses and spots where the items differ in each run. Open one to see what you can find there. With a "?" as well, the place itself may not be there.',
    expansionHint: 'Added by the expansion. Turn this off if you do not have it.',
    showTypes: (group: string) => `Show types: ${group}`,
    toggleSection: (title: string) => `Show or hide: ${title}`,
    about: 'About this map',
    mode: 'Difficulty',
    allModes: 'All modes',
  },
  world: {
    title: 'Great Bear Island',
    hint: 'Choose a region to open its map.',
    map: 'World map',
    way: 'Direct way',
    passage: 'Through a cave, mine or dam, or by boat',
    note: 'Regions have their true size, apart from Port Remnant and Anna Island, which are drawn smaller. Their places are worked out from the exits that join them, so north can differ from the maps of the regions. The land between them and the coast are only drawn to fill the map.',
  },
  connections: {
    title: 'Regions and exits',
    exits: (count: number) => `${count} ${count === 1 ? 'exit' : 'exits'} to other regions`,
    show: 'world map',
    hint: 'Choose an exit to see it on its map, or a region to go there.',
    leadsTo: 'Leads to',
    open: (region: string) => `Go to ${region}`,
    noMap: (region: string) => `Leads to ${region} (no map here yet)`,
    through: (passages: readonly string[]) => `Through ${passages.join(', ')}`,
  },
  search: {
    label: 'Search the map',
    /** Shown instead of results. */
    empty: {
      [LoadState.Loading]: 'Getting the search ready…',
      [LoadState.Ready]: 'No markers found.',
      [LoadState.Failed]:
        'The search could not be loaded. Check your connection, then reload the page.',
    } satisfies Record<LoadState, string>,
    resultDetail: (type: string, region: string) => `${type}, ${region}`,
    place: 'Place',
    itemDetail: (containers: number, region: string) =>
      `Show on the map: ${containers} ${containers === 1 ? 'container' : 'containers'}, ${region}`,
    /** `item` is what was searched for, `where` the building and region. */
    containerDetail: (item: string, chance: string, where: readonly string[], isMaybe: boolean) =>
      [`${item} ${chance}`, ...where, ...(isMaybe ? ['may not be there'] : [])].join(', '),
    /** Instead of a chance, when the player's save tells. */
    inSave: 'in your save',
    inside: (building: string) => `inside ${building}`,
    indoorDetail: (type: string, building: string, region: string) =>
      `${type}, inside ${building}, ${region}`,
  },
  highlight: {
    /** `known` are those that have it in the player's save, among all of them. */
    containers: (item: string, containers: number, known = 0) => {
      const places = (count: number) => `${count} ${count === 1 ? 'container' : 'containers'}`;
      if (containers === 0) return `${item}: no containers on this map`;
      if (known === 0) return `${item}: ${places(containers)} can hold it`;
      const others = containers - known;
      const inSave = `${item}: ${places(known)} with it in your save`;
      return others === 0 ? inSave : `${inSave}, ${others} more can hold it`;
    },
    /** `spots` are those that the game picks from. One can have several markers, or none on the map. */
    group: (name: string, markers: number, spots: number) =>
      `${name}: ${markers} markers in ${spots} possible spots`,
    clear: 'Show all markers again',
  },
  runs: {
    label: 'Run',
    firstName: 'My run',
    mode: (mode: string) => `/ ${mode}`,
    manage: 'Manage runs',
    dialogTitle: 'Your runs',
    close: 'Close',
    name: 'Name',
    current: 'You are here',
    summary: (mode: string, found: number, hasSave: boolean) =>
      `${mode}, ${found} found${hasSave ? ', from a game save' : ''}`,
    open: 'Open',
    openNamed: (name: string) => `Open ${name}`,
    edit: 'Edit',
    editNamed: (name: string) => `Edit ${name}`,
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    deleteNamed: (name: string) => `Delete ${name}`,
    confirmDelete: (name: string) =>
      `Delete "${name}"? What you found, your notes and what you drew only for this run are lost. Your save in the game stays. This cannot be undone.`,
    confirm: 'Yes, delete',
    keep: 'Keep it',
    newRun: 'New run',
    create: 'Create run',
  },
  explore: {
    name: 'Just explore',
    hint: 'The whole map: nothing hidden by a save, in all difficulties. Your runs stay as they are.',
  },
  saveRun: {
    titleNew: 'New run for your save',
    titleKnown: 'This save already has a run',
    /** The name in the game, and the file that the player chose. */
    save: (name: string, fileName: string) =>
      `"${name || fileName}"${name && fileName ? ` (file ${fileName})` : ''}`,
    hint: (save: string) =>
      `${save} gets a run of its own, which remembers the save and what you found.`,
    question: (save: string) =>
      `You opened ${save} before. Go on in its run, with what you found there, or start a new one?`,
    switchTo: (run: string) => `Switch to ${run}`,
    name: 'Name of the new run',
    create: 'Create new run',
    cancel: 'Cancel',
  },
  editor: {
    titles: {
      [EditorKind.Closed]: '',
      [EditorKind.PickingSpot]: '',
      [EditorKind.NewMarker]: 'New marker',
      [EditorKind.OwnMarker]: 'Your marker',
      [EditorKind.Note]: 'Note',
      [EditorKind.DrawingRoute]: '',
      [EditorKind.NewRoute]: 'New route',
      [EditorKind.Route]: 'Your route',
      [EditorKind.DrawingArea]: '',
      [EditorKind.NewArea]: 'New area',
      [EditorKind.Area]: 'Your area',
    } satisfies Record<EditorKind, string>,
    add: 'Add marker',
    pickSpot: 'Tap the map where the marker belongs.',
    cancel: 'Cancel',
    close: 'Close',
    name: 'Name',
    type: 'Type',
    typeOption: (group: string, type: string) => `${group}: ${type}`,
    note: 'Note (optional)',
    noteFor: (marker: string) => `Note for ${marker}`,
    noteHint: 'Saved in the current run. Leave it empty to remove the note.',
    inAllRuns: 'Show in all runs',
    save: 'Save',
    delete: 'Delete',
    confirmDelete: (name: string) => `Delete "${name}"? This cannot be undone.`,
  },
  drawings: {
    edit: 'Edit',
    editNamed: (name: string) => `Edit ${name}`,
    color: 'Color',
    colors: {
      [DrawingColor.Red]: 'Red',
      [DrawingColor.Orange]: 'Orange',
      [DrawingColor.Green]: 'Green',
      [DrawingColor.Blue]: 'Blue',
      [DrawingColor.Purple]: 'Purple',
    } satisfies Record<DrawingColor, string>,
  },
  routes: {
    title: 'Routes',
    show: 'Show routes',
    draw: 'Draw route',
    drawHint: (points: number) =>
      points === 0 ? 'Tap the map to add points.' : `Points: ${points}`,
    finish: 'Finish',
    undo: 'Undo',
  },
  areas: {
    title: 'Areas',
    show: 'Show areas',
    draw: 'Mark area',
    centerHint: 'Tap the middle of the area.',
    edgeHint: 'Now tap its edge.',
  },
  share: {
    open: 'Share with a friend',
    title: 'Share with a friend',
    hint: 'The link holds what you choose, including the notes of your markers. Nothing is uploaded.',
    markers: 'Markers',
    copy: 'Copy link',
    copied: 'Link copied',
    copyFailed: 'Could not copy the link.',
    tooLong: 'This is too much for a link. Choose less, or export your runs instead.',
    receivedTitle: 'Shared with you',
    receivedFor: (region: string) => `For the map "${region}":`,
    addTo: (run: string) => `Add to "${run}"`,
    addToAll: 'Add to all runs',
    decline: 'Do not add',
    unknownRegion: 'This link is for a map that does not exist here.',
    problems: {
      [ShareProblem.Newer]:
        'This link was made with a newer version of the site. Reload the page and open it again.',
      [ShareProblem.Damaged]: 'This link is damaged. It may have been cut off; ask for a new one.',
    } satisfies Record<ShareProblem, string>,
  },
  settings: {
    title: 'Map settings',
    language: 'Language',
    iconSize: 'Icon size',
    iconSizes: {
      [IconSize.Small]: 'Small',
      [IconSize.Medium]: 'Medium',
      [IconSize.Large]: 'Large',
    } satisfies Record<IconSize, string>,
    mapDetails: 'On the map',
    placeNames: 'Place names',
    paperGrain: 'Paper texture',
    heights: 'Height colours',
    trees: 'Trees',
    groupMarkers: 'Tidy up close markers',
    mapBrightness: 'Map brightness',
    mapBrightnesses: {
      [MapBrightness.Normal]: 'Normal',
      [MapBrightness.Dim]: 'Dim',
      [MapBrightness.Dark]: 'Dark',
    } satisfies Record<MapBrightness, string>,
  },
  feedback: {
    question: 'Found a mistake?',
    open: 'send feedback',
    report: 'Report a mistake',
    title: 'Send feedback',
    hint: 'Tell us about a mistake on the map or in a translation, a problem with the site or an idea. The form opens on Google Forms in a new tab. You do not need an account.',
    place: (names: readonly string[]) =>
      `The form starts with the place you have open, and you can change it: ${names.join(', ')}.`,
    privacy: 'Your runs, notes and own markers are not sent.',
    openForm: 'Open the form',
    offline: 'You are offline. Sending feedback needs internet: try again when you are connected.',
  },
  donation: {
    question: 'Like the map?',
    open: 'support it',
    title: 'Support the map',
    hint: 'The map is free and stays free. A donation is a voluntary thank-you to the fans who make it, and unlocks nothing. It does not go to Hinterland Studio.',
    accepted: (coins: readonly string[], networks: readonly string[]) =>
      `Accepted coins: ${coins.join(', ')}. Use one of these networks: ${networks.join(', ')}.`,
    qrCode: 'QR code of the wallet address',
    copy: 'Copy address',
    copied: 'Copied. Compare the first and last characters after you paste it.',
    copyFailed: 'Could not copy the address. Select the text instead.',
    warning:
      'Do not send on other networks, such as Tron or Solana: the coins may be lost. Payments cannot be taken back.',
  },
  save: {
    title: 'Your game save',
    open: 'Choose file (no auto-update)',
    close: 'Close save',
    hint: 'See what is really there in your own game. The file stays on your device.',
    steps: {
      folder: 'On Windows, open this folder in File Explorer:',
      copyFolder: 'Copy folder',
      folderCopied: 'Copied. Paste it into the address bar of File Explorer.',
      folderCopyFailed: 'Could not copy the folder. Select the text instead.',
      file: 'Find your save: sandbox1, sandbox2 and so on. The newest file is the game you played last.',
      drag: 'Drag that file onto this page.',
    },
    dropTitle: 'Important: only drag and drop updates automatically',
    dropHere:
      'Drag the file here, and the map follows your game each time it saves. If you choose it with the button, you have to choose it again after every save.',
    dropNow: 'Drop it anywhere on the page.',
    isLive: 'Updates automatically while you play.',
    isNotLive: 'Does not update automatically.',
    savedAt: (time: Date) =>
      `Saved by the game: ${time.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`,
    file: (fileName: string) => `File: ${fileName}`,
    refresh: 'Refresh save',
    chooseAgain: 'Choose file again',
    /** `mode` is left out for custom games. */
    name: (name: string, mode: string | undefined) => [name, mode].filter(Boolean).join(', '),
    counts: (here: number, missing: number) =>
      `${here} markers confirmed, ${missing} not there. The save says nothing about the others.`,
    loading: 'Reading your save…',
    /** The player went straight into a building, for example with a boat. */
    onlyInside: (region: string, here: number, missing: number) =>
      `You have not been outdoors in ${region} in this run yet, so this is only about what is inside: ${here} markers confirmed, ${missing} not there.`,
    notVisited: (region: string) => `You have not been in ${region} in this run yet.`,
    hideMissing: 'Hide what is not there',
    markEmpty: (count: number) => `Mark empty containers (${count})`,
    neverInside:
      'In your save: you have not been inside yet. The game decides what is there when you go in.',
    layout: (name: string, wasInside: boolean) =>
      `In your save: this one is ${name.charAt(0).toLowerCase()}${name.slice(1)}.${wasInside ? '' : ' You have not been inside yet, so what is there by chance is not known.'}`,
    neverInsideHere:
      'Your save does not have this building yet, so everything that could be here is shown. Go inside in the game, save, and open the save again.',
    taken:
      'This run belongs to your save and remembers it. What you take in the game is marked as found.',
    onlyVisited: 'Buildings with a loading screen are in the save once you have been inside.',
    problems: {
      [SaveProblem.TooLarge]: 'This file is too large for a save.',
      [SaveProblem.Unreadable]:
        'This file could not be read as a save. Choose a file such as sandbox1, without an ending.',
      [SaveProblem.NotLoaded]:
        'The save could not be compared with the map. Check your connection, then reload the page.',
    } satisfies Record<SaveProblem, string>,
    /** Nothing for what is there: that it is on the map says so. */
    states: {
      [SpotState.Possible]:
        'In your save: the game picked this spot, but it can still be empty by chance.',
      [SpotState.LeftOut]: 'In your save: not in this run.',
      [SpotState.Gone]: 'In your save: not here. It was taken or used up, or the game left it out.',
    } satisfies Record<Exclude<SpotState, SpotState.Here>, string>,
    lies: (items: readonly string[]) => `In your save:\n${bulletList(items)}`,
    searched: (items: readonly string[]) =>
      items.length > 0
        ? `In your save: searched. Still inside:\n${bulletList(items)}`
        : 'In your save: searched and empty.',
    unsearched: (items: readonly string[]) =>
      items.length > 0
        ? `In your save: not searched yet. Inside:\n${bulletList(items)}`
        : 'In your save: not searched yet, but empty.',
    itemCount: (name: string, count: number) => (count > 1 ? `${count} ${name}` : name),
  },
  backup: {
    title: 'Backup',
    hint: 'Runs are saved only in this browser. Export them to keep a copy or move to another device.',
    export: 'Export all runs',
    import: 'Import runs',
    imported: (count: number) =>
      count === 1 ? 'Added 1 run to your list.' : `Added ${count} runs to your list.`,
    problems: {
      [ImportProblem.TooLarge]: 'Nothing was imported: the file is too large.',
      [ImportProblem.Newer]:
        'Nothing was imported: the file comes from a newer version. Reload the page and try again.',
      [ImportProblem.Damaged]: 'Nothing was imported: this is not a runs file, or it is damaged.',
    } satisfies Record<ImportProblem, string>,
  },
  found: {
    progress: (found: number, total: number) => `Found: ${found} of ${total}`,
    /** Large figure for the eye, beside `ofTotal`. Screen readers get `progress`. */
    bigCount: (found: number) => twoDigits(found),
    ofTotal: (total: number) => `/ ${total} found`,
    shortCount: (found: number, total: number) => `${twoDigits(found)}/${total}`,
    hide: 'Hide found markers',
    reset: 'Reset',
    confirmReset: (place: string) => `Mark everything in ${place} as not found?`,
    notSaved: 'Your browser blocks saving, so this is lost when you close the page.',
  },
  marker: {
    edit: 'Edit',
    hideType: 'Hide this type',
    showGroup: 'Show all possible spots',
    addNote: 'Add note',
    editNote: 'Edit note',
    note: (note: string) => `Your note: ${note}`,
    found: 'Found',
    close: 'Close',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    linkCopyFailed: 'Could not copy. Use the address bar instead.',
    kind: (group: string, type: string) => `${group} · ${type}`,
    chance: (percents: readonly RandomCountText[]) =>
      `Chance to be here: about ${percentList(percents)}.`,
    onlyWithExpansion: (name: string) => `Only with the ${name} expansion.`,
    onlyInModes: (modes: string[]) => `Only in: ${modes.join(', ')}`,
    climb: (height: number, ledges: number) =>
      `Climb of ${height} m${ledges > 0 ? `, with ${ledges} ${ledges === 1 ? 'ledge' : 'ledges'} partway` : ''}.`,
    bringRope: 'No rope here when the game starts: bring a climbing rope for the anchor.',
    climbBottom: (name: string) => `${name}, bottom`,
    randomSpots: (counts: readonly RandomCountText[], of: number, unknown: readonly string[]) =>
      `May not be here: of ${of} spots like this, each run uses ${countList(counts)}.${unknownModes(unknown)}`,
    randomLayouts: (
      counts: readonly RandomCountText[],
      of: number,
      within: number,
      unknown: readonly string[],
    ) =>
      `May not be here: this place has ${of} versions, and this is in ${within} of them. Each run uses ${countList(counts)}.${unknownModes(unknown)}`,
  },
  facts: {
    [FactKind.Note]: ({ note }) => markerNotes[note],
    [FactKind.Gives]: ({ items, needsTool }) =>
      `Gives ${items.map(({ name, count = 1 }) => `${count} ${name}`).join(', ')}.${needsTool ? ' Needs a tool.' : ''}`,
    [FactKind.SomeOf]: ({ count, items }) =>
      `${range(count)} of: ${items.map(({ name }) => name).join(', ')}.`,
    [FactKind.Holds]: ({ items, modes }) =>
      `Always holds: ${items.map(heldItem).join(', ')}${modes ? ` (${modeList(modes)})` : ''}.`,
    [FactKind.Scatter]: ({ count, radius, length, days }) => {
      const back = days
        ? `back ${days.join('-')} days after you take them, later the longer a run lasts`
        : 'they do not come back';
      return length === undefined
        ? `Scatter spot: ${count.join('-')} within ${radius} m, ${back}.`
        : `${range(count)} along a line of about ${length} m, ${back}.`;
    },
    [FactKind.Spots]: ({ count }) => `${count} such spots here.`,
    [FactKind.Pile]: ({ count, upTo }) => `${upTo ? 'Up to ' : ''}${count} of them here.`,
    [FactKind.Animals]: ({ radius, most }) => {
      const [first, ...others] = most;
      const spot = radius === undefined ? 'Spawn point' : `Spawn area, ${radius} m radius`;
      return first && others.length === 0
        ? `${spot}. Up to ${first.count} at once.`
        : `${spot}. Most at once: ${most.map(countInModes).join('; ')}.`;
    },
    [FactKind.Territory]: ({ level, days }) =>
      `${level === undefined ? '' : `Its territory at threat level ${level}. `}The first cougar comes after this many days: ${SURVIVAL_MODES.map((mode) => `${days[mode].join('-')} in ${modeNames[mode]}`).join('; ')}.`,
    [FactKind.Storm]: ({ hours }) =>
      `In the ${hours} hours after a blizzard, rarer things can wash up too.`,
    [FactKind.Repair]: ({ items }) =>
      `Broken until it is repaired. Needs: ${items.map(({ name, count = 1 }) => `${count} ${name}`).join(', ')}.`,
    [FactKind.Climb]: ({ height }) =>
      `Can be climbed without a rope${height === undefined ? '' : `, about ${height} m`}.`,
    [FactKind.Caches]: ({ counts }) =>
      `The game shuffles the insides of such bunkers for every run. ${counts
        .map(
          ({ of, stocked, rifles, modes }) =>
            `${modeList(modes)}: ${stocked} of ${of} hold supplies${rifles ? `, ${rifles} with a hunting rifle` : ''}`,
        )
        .join('. ')}. The others are empty.`,
    [FactKind.Start]: ({ counts }) => {
      const [first, ...others] = counts;
      if (!first || others.length > 0) {
        const numbers = counts.map(({ count, modes }) => `one of ${count} in ${modeList(modes)}`);
        return `An outdoor spot where a new game in this region can start: ${numbers.join('; ')}.`;
      }
      const which =
        first.count === 1 ? 'The only outdoor spot' : `One of ${first.count} outdoor spots`;
      return `${which} where a new game in this region can start.`;
    },
    /** One of several things that share a marker, with what is known of it. */
    [FactKind.Part]: (name: string, facts: string) => `${name}: ${facts}`,
  } satisfies FactTexts,
  expansions: {
    [Expansion.FarTerritory]: 'Far Territory',
    [Expansion.IronRoad]: 'Iron Road',
  } satisfies Record<Expansion, string>,
  loot: {
    title: 'Can hold, by chance',
    count: (items: number) => `${items} possible ${items === 1 ? 'item' : 'items'}`,
    percent: percentRange,
    empty: (percent: string) => `None of these: ${percent}`,
    hint: (expansion: string | undefined) =>
      `Estimated from the game files, ${expansion ? `with items of the ${expansion} expansion` : 'without items of the expansions'}.`,
    chooseMode: 'Choose a difficulty for its own numbers.',
  },
  interior: {
    lookInside: 'Look inside',
    goOutside: 'Go outside',
    goThrough: 'Go through',
    contents: (things: number, floors: number) =>
      `Markers inside: ${things}${floors > 1 ? `, on ${floors} floors` : ''}`,
    label: (building: string) => `Inside: ${building}`,
    back: (region: string) => `Back to ${region}`,
    close: 'Back to the map',
    floors: 'Floors',
    /** Of a cave in 3D, instead of one of them. */
    allLevels: 'All levels',
    stairsTo: (floor: string) => `Stairs: ${floor}`,
    planUpright: 'Turn plan upright',
    turnLeft: 'Turn plan left',
    turnRight: 'Turn plan right',
    metres: (length: number) => `${length} m`,
    list: 'On this floor',
    empty: 'Nothing to show on this floor. Check the legend.',
    foundNamed: (name: string) => `Found: ${name}`,
    maybe: 'may not be there',
    layouts: 'Possible insides',
    layoutsHint: 'Each run has one of these here. The game picks it at random.',
    /** `onlyIn`: the difficulties that can have it, when others cannot. */
    layoutChance: (percents: readonly RandomCountText[], onlyIn: readonly string[]) =>
      `${percentList(percents)}${onlyIn.length > 0 ? `, only in ${onlyIn.join(', ')}` : ''}`,
    isLayout: (name: string) => `${name}. Picked at random for each run, so yours can be another.`,
    kinds: {
      [FloorKind.Upper]: 'Upper floor',
      [FloorKind.Upstairs]: 'Upstairs',
      [FloorKind.Loft]: 'Loft',
      [FloorKind.Ground]: 'Ground floor',
      [FloorKind.Basement]: 'Basement',
      [FloorKind.Lower]: 'Lower floor',
      [FloorKind.Level1]: 'Level 1',
      [FloorKind.Level2]: 'Level 2',
      [FloorKind.Level3]: 'Level 3',
      [FloorKind.Level4]: 'Level 4',
      [FloorKind.Level5]: 'Level 5',
      [FloorKind.Level6]: 'Level 6',
    } satisfies Record<FloorKind, string>,
  },
  groups: {
    [MarkerGroup.Shelter]: 'Shelter',
    [MarkerGroup.Crafting]: 'Crafting',
    [MarkerGroup.Loot]: 'Loot',
    [MarkerGroup.Items]: 'Items',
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
    [MarkerType.Bed]: 'Bed',
    [MarkerType.Workbench]: 'Workbench',
    [MarkerType.Forge]: 'Forge',
    [MarkerType.MillingMachine]: 'Milling machine',
    [MarkerType.AmmunitionBench]: 'Ammunition bench',
    [MarkerType.Container]: 'Container',
    [MarkerType.Safe]: 'Safe',
    [MarkerType.HiddenCache]: 'Rock cache',
    [MarkerType.SupplyCache]: 'Supply cache',
    [MarkerType.Bunker]: 'Prepper cache',
    [MarkerType.Corpse]: 'Corpse',
    [MarkerType.Firearm]: 'Firearm',
    [MarkerType.Ammunition]: 'Ammunition',
    [MarkerType.Archery]: 'Bow and arrows',
    [MarkerType.Knife]: 'Knife',
    [MarkerType.Hatchet]: 'Hatchet',
    [MarkerType.Tool]: 'Tool',
    [MarkerType.FireAndLight]: 'Fire and light',
    [MarkerType.Food]: 'Food and drink',
    [MarkerType.Medicine]: 'Medicine',
    [MarkerType.Clothing]: 'Clothing and bedding',
    [MarkerType.Supplies]: 'Crafting supplies',
    [MarkerType.Campfire]: 'Campfire',
    [MarkerType.Stove]: 'Stove',
    [MarkerType.SnowShelter]: 'Snow shelter',
    [MarkerType.RecoveryCamp]: 'Recovery camp',
    [MarkerType.Acorns]: 'Acorns',
    [MarkerType.Breakdown]: 'Break down',
    [MarkerType.Stone]: 'Stones',
    [MarkerType.Salt]: 'Salt',
    [MarkerType.Cattail]: 'Cattail',
    [MarkerType.Sapling]: 'Sapling',
    [MarkerType.RoseHip]: 'Rose hip',
    [MarkerType.Reishi]: 'Reishi mushroom',
    [MarkerType.OldMansBeard]: "Old man's beard",
    [MarkerType.Burdock]: 'Burdock',
    [MarkerType.Plants]: 'Other plant',
    [MarkerType.Stick]: 'Sticks',
    [MarkerType.Branch]: 'Branches',
    [MarkerType.Limb]: 'Limbs',
    [MarkerType.Wood]: 'Firewood',
    [MarkerType.Coal]: 'Coal',
    [MarkerType.FishingSpot]: 'Fishing spot',
    [MarkerType.Beachcombing]: 'Beachcombing',
    [MarkerType.Water]: 'Water',
    [MarkerType.Deer]: 'Deer',
    [MarkerType.Rabbit]: 'Rabbit',
    [MarkerType.Ptarmigan]: 'Ptarmigan',
    [MarkerType.Wolf]: 'Wolf',
    [MarkerType.Timberwolf]: 'Timberwolf',
    [MarkerType.Bear]: 'Bear',
    [MarkerType.Moose]: 'Moose',
    [MarkerType.Cougar]: 'Cougar',
    [MarkerType.Carcass]: 'Carcass',
    [MarkerType.PlayerSpawn]: 'Player spawn',
    [MarkerType.RegionTransition]: 'Region transition',
    [MarkerType.RopeClimb]: 'Rope climb',
    [MarkerType.CliffClimb]: 'Cliff climb',
    [MarkerType.WeakIce]: 'Weak ice',
    [MarkerType.Door]: 'Door',
    [MarkerType.Landmark]: 'Landmark',
    [MarkerType.Cairn]: 'Cairn',
    [MarkerType.Collectible]: 'Collectible',
    [MarkerType.Machine]: 'Machine',
    [MarkerType.Transmitter]: 'Transmitter',
    [MarkerType.Trader]: 'Trader',
  } satisfies Record<MarkerType, string>,
  modes: modeNames,
};
