import { expect, test } from 'vitest';
import type { Fact } from '../data/factSchema';
import { FactKind } from '../enums/FactKind';
import { MarkerNote } from '../enums/MarkerNote';
import { SurvivalMode } from '../enums/SurvivalMode';
import { factText } from './factText';

const { Pilgrim, Stalker, Misery } = SurvivalMode;
const rope = { name: 'Rope' };

test.each<[string, Fact]>([
  ['Opens a lock with a code.', { kind: FactKind.Note, note: MarkerNote.Keypad }],
  [
    'Gives 7 Stick, 1 Rope. Needs a tool.',
    { kind: FactKind.Gives, items: [{ name: 'Stick', count: 7 }, rope], needsTool: true },
  ],
  [
    '1 of: Rope, Cloth.',
    { kind: FactKind.SomeOf, count: [1, 1], items: [rope, { name: 'Cloth' }] },
  ],
  ['5-8 of: Rope.', { kind: FactKind.SomeOf, count: [5, 8], items: [rope] }],
  [
    'Always holds: 2 Cloth (only in Pilgrim, Stalker), Rope.',
    {
      kind: FactKind.Holds,
      items: [{ name: 'Cloth', count: 2, modes: [Pilgrim, Stalker] }, rope],
    },
  ],
  ['Always holds: Rope (Misery).', { kind: FactKind.Holds, items: [rope], modes: [Misery] }],
  [
    'Scatter spot: 1-3 within 4 m, they do not come back.',
    { kind: FactKind.Scatter, count: [1, 3], radius: 4 },
  ],
  [
    '2 along a line of about 50 m, back 2.5-4 days after you take them, later the longer a run lasts.',
    { kind: FactKind.Scatter, count: [2, 2], length: 50, days: [2.5, 4] },
  ],
  ['3 such spots here.', { kind: FactKind.Spots, count: 3 }],
  ['Up to 2 of them here.', { kind: FactKind.Pile, count: 2, upTo: true }],
  [
    'Spawn point. Up to 1 at once.',
    { kind: FactKind.Animals, most: [{ count: 1, modes: [Pilgrim] }] },
  ],
  [
    'Spawn area, 8 m radius. Most at once: 1 in Pilgrim; 4 in Stalker, Misery.',
    {
      kind: FactKind.Animals,
      radius: 8,
      most: [
        { count: 1, modes: [Pilgrim] },
        { count: 4, modes: [Stalker, Misery] },
      ],
    },
  ],
  ['Can be climbed without a rope, about 6 m.', { kind: FactKind.Climb, height: 6 }],
  [
    'The only outdoor spot where a new game in this region can start.',
    { kind: FactKind.Start, counts: [{ count: 1, modes: [Pilgrim] }] },
  ],
  [
    'Stick: 3 such spots here.',
    { kind: FactKind.Part, name: 'Stick', facts: [{ kind: FactKind.Spots, count: 3 }] },
  ],
])('says "%s"', (words, fact) => {
  expect(factText([fact])).toBe(words);
});

test('puts several facts behind each other, and says nothing without any', () => {
  const spots: Fact = { kind: FactKind.Spots, count: 3 };
  expect(factText([spots, spots])).toBe('3 such spots here. 3 such spots here.');
  expect(factText()).toBeUndefined();
});
