import { LITERAL_LIMIT, LONG_LENGTH } from '../constants/lzf';

/** Unpacks data that was compressed with LZF. Throws when it is not such data. */
export function unpackLzf(packed: Uint8Array): Uint8Array {
  let output = new Uint8Array(packed.length * 4);
  let length = 0;
  let at = 0;

  const next = () => {
    const byte = packed[at++];
    if (byte === undefined) throw new Error('LZF data ends too early');
    return byte;
  };
  const makeRoom = (more: number) => {
    if (length + more <= output.length) return;
    const larger = new Uint8Array(Math.max(output.length * 2, length + more));
    larger.set(output);
    output = larger;
  };

  while (at < packed.length) {
    const control = next();
    if (control < LITERAL_LIMIT) {
      const count = control + 1;
      if (at + count > packed.length) throw new Error('LZF data ends too early');
      makeRoom(count);
      output.set(packed.subarray(at, at + count), length);
      at += count;
      length += count;
      continue;
    }
    const short = control >> 5;
    const count = 2 + (short === LONG_LENGTH ? short + next() : short);
    const from = length - ((control & 31) << 8) - next() - 1;
    if (from < 0) throw new Error('LZF data points before its start');
    makeRoom(count);
    // One by one: the copied part can reach into what is being written.
    for (let step = 0; step < count; step++) output[length + step] = output[from + step] ?? 0;
    length += count;
  }
  return output.subarray(0, length);
}
