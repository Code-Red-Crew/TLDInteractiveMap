import { MAX_SHARE_BYTES, SHARE_VERSION } from '../constants/share';
import { shareSchema, type Share } from '../data/share';
import { ShareProblem } from '../enums/ShareProblem';
import { packText, unpackText } from './packedText';

/** Packs shared data into text that can be used in an address. */
export async function encodeShare(share: Share): Promise<string> {
  // Parsing drops what does not belong in a link, such as ids.
  const json = JSON.stringify(shareSchema.parse(share));
  return packText(json);
}

/** Unpacks a link. Anybody can write one, so nothing in it is trusted. */
export async function decodeShare(code: string): Promise<Share | ShareProblem> {
  let data: unknown;
  try {
    data = JSON.parse(await unpackText(code, MAX_SHARE_BYTES));
  } catch {
    return ShareProblem.Damaged;
  }

  const result = shareSchema.safeParse(data);
  if (result.success) return result.data;
  return isNewer(data) ? ShareProblem.Newer : ShareProblem.Damaged;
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
