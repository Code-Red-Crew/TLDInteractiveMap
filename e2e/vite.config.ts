import { readFileSync } from 'node:fs';
import { mergeConfig, type Plugin } from 'vite';
import site from '../vite.config.ts';

/** Files of the sample region and building, by their path on the site, with their type. */
const assets = [
  { path: 'maps/sample-region.webp', source: 'e2e/regions/sample-region.webp', type: 'image/webp' },
  ...['loft', 'ground', 'basement'].map((floor) => ({
    path: `interiors/sample-cabin/${floor}.svg`,
    source: `e2e/interiors/${floor}.svg`,
    type: 'image/svg+xml',
  })),
].map((asset) => ({ ...asset, content: readFileSync(asset.source) }));

/** Where the site lists its data files, and the folder with the samples to add there. */
const dataFiles = [
  { module: '/src/data/regions.ts', files: "'./regions/*.json'", samples: "'/e2e/regions/*.json'" },
  {
    module: '/src/data/interiors.ts',
    files: "'./interiors/*.json'",
    samples: "'/e2e/interiors/*.json'",
  },
];

/**
 * Adds the sample region, with the inside of its cabin, to the site that the browser tests use. Its few placeholder markers stay the same
 * when the real maps are made again from the game. The real site has no trace of it.
 */
function sampleRegion(): Plugin {
  return {
    name: 'sample-region',
    enforce: 'pre',
    transform(code, id) {
      const data = dataFiles.find(({ module }) => id.split('?')[0]?.endsWith(module));
      if (!data) return undefined;
      if (!code.includes(data.files))
        throw new Error(`${data.module} no longer lists its files this way`);
      return code.replace(data.files, `[${data.files}, ${data.samples}]`);
    },
    generateBundle() {
      for (const { path, content } of assets) {
        this.emitFile({ type: 'asset', fileName: path, source: content });
      }
    },
    configureServer(server) {
      for (const { path, type, content } of assets) {
        server.middlewares.use(`/${path}`, (_, response) => {
          response.setHeader('Content-Type', type);
          response.end(content);
        });
      }
    },
  };
}

export default mergeConfig(site, { plugins: [sampleRegion()] });
