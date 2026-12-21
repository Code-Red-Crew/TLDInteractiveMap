import { readFileSync } from 'node:fs';
import { mergeConfig, type Plugin } from 'vite';
import site from '../vite.config.ts';

const image = readFileSync('e2e/regions/sample-region.webp');
const imagePath = 'maps/sample-region.webp';
const regionFiles = "'./regions/*.json'";

/**
 * Adds the sample region to the site that the browser tests use. Its few placeholder markers stay the same
 * when the real maps are made again from the game. The real site has no trace of it.
 */
function sampleRegion(): Plugin {
  return {
    name: 'sample-region',
    enforce: 'pre',
    transform(code, id) {
      if (!id.split('?')[0]?.endsWith('/src/data/regions.ts')) return undefined;
      if (!code.includes(regionFiles))
        throw new Error('regions.ts no longer lists its files this way');
      return code.replace(regionFiles, `[${regionFiles}, '/e2e/regions/*.json']`);
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: imagePath, source: image });
    },
    configureServer(server) {
      server.middlewares.use(`/${imagePath}`, (_, response) => {
        response.setHeader('Content-Type', 'image/webp');
        response.end(image);
      });
    },
  };
}

export default mergeConfig(site, { plugins: [sampleRegion()] });
