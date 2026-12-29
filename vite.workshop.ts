import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { dirname } from 'node:path';
import { format, resolveConfig } from 'prettier';
import type { Plugin } from 'vite';
// With the extensions: see vite.config.ts.
import {
  editsPath,
  exportedPath,
  hasOldPictures,
  picturesPath,
  problemsWith,
  pictureSource,
  readEdits,
  readExportedTrails,
  readInterior,
  readRegion,
  siteEdits,
  type DataFolder,
  type EditedKind,
} from './vite.edits.ts';

const { editsFileSchema, EditedFile, insideList, isTrailEdit, TRAIL_PICTURES, WORKSHOP_PATH } =
  siteEdits;
const MAX_BODY_BYTES = 20_000_000;

async function readBody(request: IncomingMessage): Promise<Buffer> {
  const parts: Buffer[] = [];
  let length = 0;
  for await (const part of request as AsyncIterable<Buffer>) {
    length += part.length;
    if (length > MAX_BODY_BYTES) throw new Error('The edits are too large');
    parts.push(part);
  }
  return Buffer.concat(parts);
}

/** Writes the edits as Prettier would, or removes the file when none are left. */
async function writeEdits(folder: DataFolder, kind: EditedKind, id: string, body: Buffer) {
  const file = editsPath(folder, kind, id);
  const { edits } = editsFileSchema.parse(JSON.parse(body.toString('utf8')));
  const problems = problemsWith(folder, kind, id, edits);
  if (problems.length > 0) throw new Error(problems.join('; '));
  if (kind === EditedFile.Regions && !edits.some(isTrailEdit)) {
    rmSync(picturesPath(folder, id), { recursive: true, force: true });
  }
  if (edits.length === 0) {
    rmSync(file, { force: true });
    return;
  }
  const options = await resolveConfig(file);
  const content = await format(JSON.stringify({ edits }), { ...options, filepath: file });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
}

/** Keeps a picture of a map with its present trails, and from what it was drawn. */
function writePicture(folder: DataFolder, id: string, name: string, body: Buffer) {
  if (body.toString('latin1', 0, 4) !== 'RIFF' || body.toString('latin1', 8, 12) !== 'WEBP') {
    throw new Error('The picture must be a WebP');
  }
  const target = picturesPath(folder, id);
  mkdirSync(target, { recursive: true });
  writeFileSync(`${target}/${name}.webp`, body);
  writeFileSync(`${target}/made-from.txt`, `${pictureSource(folder, id)}\n`);
}

const idsIn = ({ data }: DataFolder, kind: EditedKind) =>
  readdirSync(`${data}/${kind}`)
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.slice(0, -'.json'.length));

const fileTypes: Record<string, string> = {
  json: 'application/json',
  svg: 'image/svg+xml',
  webp: 'image/webp',
};

const answer = (response: ServerResponse, status: number, content: unknown) => {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json');
  response.setHeader('Cache-Control', 'no-store');
  response.end(typeof content === 'string' ? content : JSON.stringify(content));
};

/**
 * What the workshop needs of the development server; the built site has none of it:
 * - `GET source/<regions|interiors>/<id>`: the exported file and its edits, as they are on the disk
 * - `GET interiors`: the ids of all buildings
 * - `GET insides`: every inside, with the markers that have it
 * - `GET file/<path inside public/>`: an exported file, without its edits
 * - `PUT edits/<regions|interiors>/<id>`: saves the edits
 * - `PUT picture/<id>/<name>`: saves a picture of the map with other trails, after the edits
 */
export function workshop(folders: readonly DataFolder[]): Plugin {
  const folderOf = (kind: EditedKind, id: string) =>
    folders.find((folder) => existsSync(exportedPath(folder, kind, id)));

  /** Only files that are there are named, so an address cannot lead out of the folder. */
  const publicFile = (src: string) =>
    folders
      .map(({ images }) => ({ images, path: `${images}/${src}` }))
      .find(
        ({ path }) =>
          /^(maps|interiors)\/[a-z0-9-]+(\/[a-z0-9_-]+)?\.(json|svg|webp)$/.test(src) &&
          existsSync(dirname(path)) &&
          readdirSync(dirname(path)).some((name) => path.endsWith(`/${name}`)),
      )?.path;

  return {
    name: 'workshop',
    apply: 'serve',
    configureServer(server) {
      const handle = async (request: IncomingMessage, response: ServerResponse) => {
        if (/^\/interiors(?:\?|$)/.test(request.url ?? '') && request.method === 'GET') {
          const ids = folders.flatMap((folder) => idsIn(folder, EditedFile.Interiors));
          return answer(response, 200, ids);
        }
        if (/^\/insides(?:\?|$)/.test(request.url ?? '') && request.method === 'GET') {
          return answer(
            response,
            200,
            insideList(
              folders.flatMap((folder) =>
                idsIn(folder, EditedFile.Regions).map((id) => readRegion(folder, id)),
              ),
              folders.flatMap((folder) =>
                idsIn(folder, EditedFile.Interiors).map((id) => readInterior(folder, id)),
              ),
            ),
          );
        }
        const [, action, rest = ''] =
          /^\/(source|file|edits|picture)\/([^?]+)/.exec(request.url ?? '') ?? [];
        if (action === 'file' && request.method === 'GET') {
          const file = publicFile(rest);
          if (file) {
            response.setHeader('Content-Type', fileTypes[file.split('.').at(-1) ?? ''] ?? '');
            response.setHeader('Cache-Control', 'no-store');
            response.end(readFileSync(file));
            return;
          }
        }
        if (action === 'picture' && request.method === 'PUT') {
          const [, mapId = '', name] = /^([a-z0-9-]+)\/([a-z]+)$/.exec(rest) ?? [];
          const known = TRAIL_PICTURES.find((one) => one === name);
          const owner = folderOf(EditedFile.Regions, mapId);
          if (known && owner && request.headers['content-type'] === 'image/webp') {
            writePicture(owner, mapId, known, await readBody(request));
            return answer(response, 200, { saved: true });
          }
        }
        const [, kindName, id = ''] = /^([a-z]+)\/([a-z0-9-]+)$/.exec(rest) ?? [];
        const kind = Object.values(EditedFile).find((one) => one === kindName);
        const folder = kind && folderOf(kind, id);
        if (kind && folder && action === 'source' && request.method === 'GET') {
          const exported: unknown = JSON.parse(
            readFileSync(exportedPath(folder, kind, id), 'utf8'),
          );
          return answer(response, 200, {
            exported,
            edits: readEdits(folder, kind, id),
            trails: kind === EditedFile.Regions ? readExportedTrails(folder, id) : [],
            hasOldPictures: kind === EditedFile.Regions && hasOldPictures(folder, id),
          });
        }
        if (kind && folder && action === 'edits' && request.method === 'PUT') {
          // Pages of other sites cannot send this type without asking first.
          if (request.headers['content-type'] !== 'application/json') {
            return answer(response, 415, { problem: 'The edits must be JSON' });
          }
          await writeEdits(folder, kind, id, await readBody(request));
          return answer(response, 200, { saved: true });
        }
        return answer(response, 404, { problem: 'Not found' });
      };

      server.middlewares.use(`/${WORKSHOP_PATH.slice(0, -1)}`, (request, response) => {
        handle(request, response).catch((error: unknown) => {
          answer(response, 400, {
            problem: error instanceof Error ? error.message : String(error),
          });
        });
      });
    },
  };
}
