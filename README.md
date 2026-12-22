# TLD Interactive Map

A fan-made interactive map for [The Long Dark](https://www.thelongdark.com/), built with React, TypeScript and Leaflet.

The project is at an early stage. It ships with one placeholder region that shows how the map works; real regions are still to come.

## Getting started

You need Node.js 24 or newer.

```sh
npm ci
npm run dev
```

| Command             | What it does                            |
| ------------------- | --------------------------------------- |
| `npm run dev`       | Start the development server            |
| `npm run build`     | Build the site into `dist/`             |
| `npm run preview`   | Serve the built site locally            |
| `npm test`          | Run the tests, including map data check |
| `npm run test:e2e`  | Run the browser tests                   |
| `npm run lint`      | Run ESLint                              |
| `npm run typecheck` | Run the TypeScript compiler             |
| `npm run format`    | Format all files with Prettier          |

The browser tests need a one-time download: `npx playwright install chromium`.

## Project structure

```
design/               Source of the link preview image and the vehicle drawings
e2e/                  Browser tests
public/maps/          Map images
public/interiors/     Plans of the floors of buildings
src/components/ui/    Generic, reusable components
src/components/       Other components, grouped by area
src/constants/        Fixed values: colours, zoom limits, defaults
src/data/             Data schema and loader
src/data/regions/     One JSON file per region
src/data/interiors/   One JSON file per building interior
src/enums/            Enums, one per file
src/hooks/            Stateful logic
src/styles/           CSS
src/text_resources/   User-facing text, one file per language
src/types/            Shared TypeScript types
src/utils/            Pure helper functions
```

ESLint reports hardcoded text, enums and constants that are outside their folders.

The site can be installed and works without internet. A service worker stores it, but not in `npm run dev`; use `npm run build` and `npm run preview` to try that.

## Adding a region

1. Put the map image in `public/maps/`.
2. Create `src/data/regions/<region-id>.json`, using `mystery-lake.json` as a guide; `src/data/schema.ts` describes every field. It is picked up automatically.
3. Run `npm test` to validate the data.

The easiest way to add markers is the placement tool. Run `npm run dev`, choose "Place a marker" on the map, click a spot and fill in the form. Then copy the JSON into the `markers` list of the region file. The tool is not part of the live site.

Marker `x` and `y` are pixels in the map image, measured from its top-left corner.

A marker's `type` is one of the values in `src/enums/MarkerType.ts`. If it exists only in some difficulty modes, list them in `modes`; leave it out otherwise.

## Interiors

A marker with an `interior` can be opened: its value is the id of a file in `src/data/interiors/`, described by `src/data/interiorSchema.ts`. Several markers can share one interior; what a player finds is still remembered for each building.

An interior lists its floors from the top down, each with a plan from `public/interiors/`, the stairs to other floors and the markers on it. Both folders are generated, so do not edit them by hand.

## Contributing

Keep changes simple, avoid duplication, build reusable pieces where it makes sense, and give each component or function one job.

Branch from `develop` and open a pull request back into it. CI checks formatting, linting, types, unit tests, browser tests and the build.

| Branch                                           | Purpose                                    | Merges into            |
| ------------------------------------------------ | ------------------------------------------ | ---------------------- |
| `main`                                           | The live site, deployed on every merge     |                        |
| `develop`                                        | Finished work waiting for the next release | `main`                 |
| `feat/*`, `fix/*`, `data/*`, `docs/*`, `chore/*` | Everyday work                              | `develop`              |
| `hotfix/*`                                       | Urgent fixes for the live site             | `main`, then `develop` |

Everyday branches are squashed. Releases and hotfixes use a merge commit.

Only add map images and data that you made yourself or have permission to use. Do not commit files extracted from the game.

## License

The code is available under the [MIT License](LICENSE). It does not cover The Long Dark itself, or map images and data credited to other authors.

## Disclaimer

This is a free, non-commercial project made by fans. TLD Interactive Map is an independent project and has not been authorized, sponsored, or otherwise approved by Hinterland Studio Inc.

The Long Dark is a trademark of Hinterland Studio Inc., registered in the United States and other countries.
