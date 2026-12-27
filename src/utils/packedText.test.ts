import { expect, test } from 'vitest';
import { packText, unpackText } from './packedText';

test('reads back what it packs, as text that can be in an address', async () => {
  const text = 'Печера ❄ '.repeat(1000);
  const code = await packText(text);
  expect(code).toMatch(/^[\w-]+$/);
  expect(await unpackText(code, 100_000)).toBe(text);
});

test('stops at the size that is allowed', async () => {
  const code = await packText(' '.repeat(1001));
  await expect(unpackText(code, 1000)).rejects.toThrow('too large');
});

test.each(['hello', '%%%', ''])('refuses "%s", which is not packed text', async (code) => {
  await expect(unpackText(code, 1000)).rejects.toThrow();
});
