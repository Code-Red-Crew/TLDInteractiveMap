import { expect, test } from 'vitest';
import { unpackLzf } from './lzf';

const unpacked = (...bytes: number[]) =>
  new TextDecoder().decode(unpackLzf(Uint8Array.from(bytes)));
const [a, b, c] = [97, 98, 99];

test('plain bytes stay as they are', () => {
  expect(unpacked(2, a, b, c)).toBe('abc');
});

test('a short copy repeats what came before', () => {
  // Length 3 + 2, starting 3 back: it reaches into what it writes.
  expect(unpacked(2, a, b, c, 3 << 5, 2)).toBe('abcabcab');
});

test('a long copy has its length in one more byte, and grows the output', () => {
  expect(unpacked(0, a, 7 << 5, 200, 0)).toBe('a'.repeat(1 + 7 + 200 + 2));
});

test.each([
  ['ends too early', [5, a]],
  ['points before its start', [0, a, 1 << 5, 9]],
])('refuses data that %s', (_, bytes) => {
  expect(() => unpacked(...bytes)).toThrow('LZF');
});
