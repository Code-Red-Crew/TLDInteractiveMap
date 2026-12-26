# TLD Interactive Map

A fan-made interactive map for [The Long Dark](https://www.thelongdark.com/), built with React, TypeScript and Leaflet.

It covers these regions so far: Mystery Lake, Pleasant Valley, Mountain Town, Forlorn Muskeg, Broken Railroad, Desolation Point, Coastal Highway, Timberwolf Mountain, Hushed River Valley, Blackrock, Bleak Inlet and Ash Canyon. From the Tales from the Far Territory expansion it has Forsaken Airfield, Transfer Pass, Far Range Branch Line, Sundered Pass and Zone of Contamination. From the Iron Road expansion it has Port Remnant and the six track sections of Anna Island. It also has these places between them: the Ravine, Winding River, Crumbling Highway, Keeper’s Pass (South and North) and Blackrock Prison. You can:

- search and filter shelters, loot, items, plants, animals and more, for each difficulty
- show only what you need, such as shelter, loot or hunting; the site remembers it
- look inside buildings, huts and vehicles, floor by floor
- see every inside that a prepper cache can have, and how likely each is
- fold the sections of the sidebar that you do not use
- see what a container can hold, and how likely, for each difficulty
- search for a place, or for an item to see which containers can hold it
- start on a world map that shows how the regions are connected
- follow the exits of a region to the next map
- see all the spots where the game can put a random item
- tick off what you have found, separately for each run
- add your own markers, notes, routes and areas, and share them with a link
- open your own save of the game and see what is really there in your run; the file stays on your device
- save the maps you choose and open them without internet
- use it in 19 languages: all those of the game

Everything you add is saved in your browser. Use Backup on the site to keep a copy or move it to another device.

Visits to the live site are counted with [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/about/). Nothing you add to the map is sent. The [privacy and legal notice](https://code-red-crew.github.io/TLDInteractiveMap/privacy/) has the details; its text is in `src/text_resources/legal.ts`. Update it in the same change when the site starts to save, send or load something new.

The site shows a wallet address for voluntary donations. It is in `src/constants/donations.ts`; `public/donation-qr.png` holds the same address, so always change both together.

## Getting started

You need Node.js 24 or newer.

```sh
npm ci
npm run dev
```

| Command                  | What it does                            |
| ------------------------ | --------------------------------------- |
| `npm run dev`            | Start the development server            |
| `npm run build`          | Build the site into `dist/`             |
| `npm run preview`        | Serve the built site locally            |
| `npm test`               | Run the tests, including map data check |
| `npm run test:e2e`       | Run the browser tests                   |
| `npm run lint`           | Run ESLint                              |
| `npm run typecheck`      | Run the TypeScript compiler             |
| `npm run format`         | Format all files with Prettier          |
| `npm run icons`          | Draw the app icons again                |
| `npm run social-preview` | Draw the link preview image again       |

The browser tests need a one-time download: `npx playwright install chromium`.

## Project structure

```
design/               Source of the link preview image and the vehicle drawings
e2e/                  Browser tests
public/maps/          Map images, each as one WebP and a grid of SVG tiles
public/interiors/     Plans of the floors of buildings
src/components/ui/    Generic, reusable components
src/components/       Other components, grouped by area
src/constants/        Fixed values: colours, zoom limits, defaults
src/data/             Data schema and loader
src/data/regions/     One JSON file per region
src/data/interiors/   One JSON file per building interior
src/data/names/       Names of places and things, one file per language
src/data/saveLinks/   What connects the markers with a save of the game
src/enums/            Enums, one per file
src/hooks/            Stateful logic
src/styles/           CSS
src/text_resources/   User-facing text: English, and the words of the other languages
src/types/            Shared TypeScript types
src/utils/            Pure helper functions
```

ESLint reports hardcoded text, enums and constants that are outside their folders.

The site can be put on the home screen of a phone like an app (`public/manifest.webmanifest`), and it opens without internet once the player has saved a map under "Offline maps". `src/data/offlineMaps.ts` stores the maps, `src/data/offlineSite.ts` stores the site that opens them (`vite.siteFiles.ts` lists its files), and the service worker `public/sw.js` answers with both. With internet, the pages always come from the server. An earlier worker stored the site for every visitor; `public/sw.js` also removes that copy, so never move or delete the file. `npm run dev` has no offline maps; use `npm run build` and `npm run preview` to try them.

## Map data

The markers of the regions, the interiors and their plans are generated. Do not edit these files by hand, because the next update overwrites them:

- `markers` and `places` in `src/data/regions/*.json`
- the map images: `public/maps/<region-id>.webp` and `public/maps/<region-id>/`
- `src/data/world.json`, `public/world.webp` and `public/world-small.webp`, the world map
- `src/data/interiors/`
- `src/data/loot.json`, `src/data/itemNames.json` and `src/data/saveLinks/`
- `src/data/names/`, the names in other languages
- `public/interiors/`

If a marker is missing or wrong, open an issue with the "Marker correction" form.

### Adding a region

1. Put the map image in `public/maps/<region-id>.webp`.
2. Create `src/data/regions/<region-id>.json`, using `mystery-lake.json` as a guide; `src/data/schema.ts` describes every field. It is picked up automatically.
3. Run `npm test` to validate the data.

`image.width` and `image.height` set the size that marker positions are measured in. A marker's `x` and `y` are pixels from the top-left corner at that size. Do not change the size or the crop of a published map: the markers, routes and areas that players added would move.

A large map can also have `image.tiles`, a square grid of SVG files shown when zoomed in. The tiles must divide the image exactly, and the WebP then only needs half the width. With `image.heights`, players can switch off the colours for the height of the land: `src` is a picture of only those colours, shown behind see-through tiles, and `plainMap` is the whole map without them. `node design/render-map.mjs <map.svg> <map.webp> <width>` makes the WebP from an SVG. Each file can be at most 5 MB.

`vite.regionData.ts` splits the data when the site is built. The page starts with a short list of the regions; the markers and interiors of a region are loaded when it is opened, and the search has an index of its own. Files of a map get a version in their address, so a changed one is always loaded again.

The build also gives every region a page of its own, such as `mystery-lake/`, with a title and description for search engines, and lists the pages and map images in `sitemap.xml`. New regions are added by themselves. The code is in `vite.searchPages.ts` and the text in `src/text_resources/pages.ts`. After each deployment the pages are sent to Bing and other search engines through [IndexNow](https://www.indexnow.org/); `public/indexnow.txt` is its public key. Google does not use it.

To add markers by hand to a new region, use the placement tool. Run `npm run dev`, choose "Place a marker" on the map, click a spot and fill in the form. Then copy the JSON into the `markers` list of the region file. The tool is not part of the live site.

If a marker exists only in some difficulty modes, list them in `modes`; leave it out otherwise.

What the map tells about a marker is in its `facts`, as data and not as a sentence: `src/data/factSchema.ts` lists the kinds, and each language has its own words for them.

### Adding a marker type to the legend

1. Add the type to `src/enums/MarkerType.ts`. The legend follows the order of this file.
2. Run `npm run typecheck`. It lists what is still missing: the group in `src/constants/markers.ts`, the icon in `src/constants/typeIcons.ts` and the label in `src/text_resources/en.ts`. The label in the other languages goes into `types` in `src/text_resources/words/*.json`; `npm test` lists those that lack it.
3. Draw the icon yourself, as a line on a 24 by 24 grid. Do not copy artwork from the game.

The legend only lists types that have markers in the open region. Never rename or remove a published type or marker id, because players' saved data refers to them.

### Interiors

A marker with an `interior` can be opened: its value is the id of a file in `src/data/interiors/`, described by `src/data/interiorSchema.ts`. Several markers can share one interior; what a player finds is still remembered for each building.

The game gives some prepper caches another inside in each run. Their markers have `layouts` instead: every inside that they can have, with its chance in each difficulty.

An interior lists its floors from the top down, each with a plan from `public/interiors/`, the stairs to other floors and the markers on it. The plans of vehicles come from the drawings in `design/vehicles/`.

## Languages

The site follows the language of the browser, and players can choose another one. English is the source; a player only downloads the language they use.

- `src/text_resources/en.ts` has the English texts.
- `src/text_resources/words/<language>.json` has the words of every other language, without code. Values stand in braces, such as `{name}`. `src/text_resources/createTexts.ts` makes the texts from them.
- `src/data/names/<language>.json` says what the places and things on the maps are called. It is generated: most names are the game's own translations.
- `src/text_resources/mapNames/<language>.json` has the names that the game does not translate. After a change, `src/data/names/` has to be made again.

A new text goes into `en.ts` and into every file in `words/`, and into `createTexts.ts` if it takes values. `npm test` fails when a language lacks a text, a value or a name. To correct a translation, change it in `words/` or `mapNames/`.

The names cannot be put in another grammatical case, so keep them apart from the sentence: after a colon or in quotation marks.

The legal notice (`legal.ts`) and the pages for search engines (`pages.ts`) are only in English.

## License

Copyright (c) 2026 Code Red Crew. All rights reserved. The code is public for viewing only: you may not use, copy, change or distribute it without written permission. See [LICENSE](LICENSE). This does not cover The Long Dark itself, or map images and data credited to other authors.

## Disclaimer

This is a free, non-commercial project made by fans. TLD Interactive Map is an independent project and has not been authorized, sponsored, or otherwise approved by Hinterland Studio Inc.

The Long Dark is a trademark of Hinterland Studio Inc., registered in the United States and other countries.
