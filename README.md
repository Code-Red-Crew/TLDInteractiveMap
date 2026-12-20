# TLD Interactive Map

An unofficial interactive map for [The Long Dark](https://www.thelongdark.com/), built with React, TypeScript and Leaflet.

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
| `npm run lint`      | Run ESLint                              |
| `npm run typecheck` | Run the TypeScript compiler             |
| `npm run format`    | Format all files with Prettier          |

## Project structure

```
public/maps/          Map images
src/components/ui/    Generic, reusable components
src/components/       Other components, grouped by area
src/constants/        Fixed values: colours, zoom limits, defaults
src/data/             Data schema and loader
src/data/regions/     One JSON file per region
src/enums/            Enums, one per file
src/hooks/            Stateful logic
src/styles/           CSS
src/text_resources/   User-facing text, one file per language
src/types/            Shared TypeScript types
src/utils/            Pure helper functions
```

ESLint reports hardcoded text, enums and constants that are outside their folders.

## Adding a region

1. Put the map image in `public/maps/`.
2. Create `src/data/regions/<region-id>.json`, using `sample-region.json` as a guide. It is picked up automatically.
3. Run `npm test` to validate the data.

Marker `x` and `y` are pixels in the map image, measured from its top-left corner.

## Contributing

Keep changes simple, avoid duplication, build reusable pieces where it makes sense, and give each component or function one job.

Create a branch, then open a pull request against `main`. CI checks formatting, linting, types, tests and the build. Merges to `main` are deployed to GitHub Pages.

Only add map images and data that you made yourself or have permission to use. Do not commit files extracted from the game.

## Disclaimer

This is a fan project. It is not affiliated with or endorsed by Hinterland Studio Inc. The Long Dark and related trademarks belong to their owners.
