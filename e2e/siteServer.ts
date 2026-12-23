import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join } from 'node:path';

const siteFolder = 'node_modules/.cache/e2e-site';
const basePath = '/TLDInteractiveMap/';
const contentTypes: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

/**
 * Serves the built site for one test at an address of its own. `replaced` are files with other content than in
 * the build, by name; take one out to serve the real file from then on.
 */
export async function startSiteServer(replaced: Map<string, string>) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const name = pathname.replace(basePath, '') || 'index.html';
    try {
      const body = replaced.get(name) ?? (await readFile(join(siteFolder, name)));
      response.setHeader('Content-Type', contentTypes[extname(name)] ?? 'text/plain');
      response.end(body);
    } catch {
      response.statusCode = 404;
      response.end();
    }
  });

  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://localhost:${port}${basePath}`,
    stop: async () => {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
