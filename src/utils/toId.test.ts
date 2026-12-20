import { expect, test } from 'vitest';
import { toId } from './toId';

test.each([
  ["Trapper's Cabin", 'trappers-cabin'],
  ['  Mine No. 3 (east) ', 'mine-no-3-east'],
  ['Café Élan', 'cafe-elan'],
  ['???', ''],
])('"%s" becomes "%s"', (name, id) => {
  expect(toId(name)).toBe(id);
});
