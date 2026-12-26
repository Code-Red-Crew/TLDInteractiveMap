import { readdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { mergeConfig, type Plugin } from 'vite';
import { siteConfig } from '../vite.config.ts';

const samples = { data: 'e2e', images: 'e2e/public' };
const types: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.json': 'application/json',
};

/** The images of the samples and the land of the 3D map, by their path on the site. */
const images = readdirSync(samples.images, { recursive: true, encoding: 'utf8' })
  .map((path) => ({ path: path.replaceAll('\\', '/'), type: types[extname(path)] }))
  .flatMap(({ path, type }) =>
    type ? [{ path, type, content: readFileSync(`${samples.images}/${path}`) }] : [],
  );

/** Adds the images of the samples to the site, which has a public folder of its own. */
function sampleImages(): Plugin {
  return {
    name: 'sample-images',
    generateBundle() {
      for (const { path, content } of images) {
        this.emitFile({ type: 'asset', fileName: path, source: content });
      }
    },
    configureServer(server) {
      for (const { path, type, content } of images) {
        server.middlewares.use(`/${path}`, (_, response) => {
          response.setHeader('Content-Type', type);
          response.end(content);
        });
      }
    },
  };
}

// The sample region and buildings are only in the site that the browser tests use. Their few placeholder markers
// stay the same when the real maps are made again from the game.
export default mergeConfig(siteConfig([{ data: 'src/data', images: 'public' }, samples]), {
  plugins: [sampleImages()],
});
