import { MAX_SHARE_BYTES, SHARE_VERSION } from '../constants/share';
import { shareSchema, type Share } from '../data/share';
import { ShareProblem } from '../enums/ShareProblem';

const format = 'deflate-raw';

/** Packs shared data into text that can be used in an address. */
export async function encodeShare(share: Share): Promise<string> {
  // Parsing drops what does not belong in a link, such as ids.
  const json = JSON.stringify(shareSchema.parse(share));
  const packed = new Blob([json]).stream().pipeThrough(new CompressionStream(format));
  const bytes = new Uint8Array(await new Response(packed).arrayBuffer());
  // Not all at once: a function call can take only so many arguments.
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

/** Unpacks a link. Anybody can write one, so nothing in it is trusted. */
export async function decodeShare(code: string): Promise<Share | ShareProblem> {
  let data: unknown;
  try {
    const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    data = JSON.parse(await unpack(bytes));
  } catch {
    return ShareProblem.Damaged;
  }

  const result = shareSchema.safeParse(data);
  if (result.success) return result.data;
  return isNewer(data) ? ShareProblem.Newer : ShareProblem.Damaged;
}

async function unpack(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const reader = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream(format))
    .getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;

  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.length;
    if (size > MAX_SHARE_BYTES) {
      await reader.cancel();
      throw new Error('The shared data is too large');
    }
    text += decoder.decode(part.value, { stream: true });
  }
  return text + decoder.decode();
}

function isNewer(data: unknown): boolean {
  return (
    typeof data === 'object' &&
    data !== null &&
    'version' in data &&
    typeof data.version === 'number' &&
    data.version > SHARE_VERSION
  );
}
