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
  '.webmanifest': 'application/manifest+json',
};

/** Serves the built site for one test, which can publish a new version or go offline. */
export async function startSiteServer() {
  let version = 1;

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    const name = pathname.replace(basePath, '') || 'index.html';
    try {
      let body: Buffer | string = await readFile(join(siteFolder, name));
      // Browsers look for an update by comparing this file.
      if (name === 'sw.js') body = `${body.toString()}\n// version ${version}`;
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
    publishNewVersion: () => {
      version++;
    },
    stop: async () => {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    },
  };
}
