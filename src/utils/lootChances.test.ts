import { expect, test } from 'vitest';
import { SurvivalMode } from '../enums/SurvivalMode';
import { lootChances } from './lootChances';

const list = {
  empty: { pilgrim: 40, voyageur: 40, stalker: 85, interloper: 94, misery: 94 },
  items: [
    { name: 'Cloth', chance: { pilgrim: 9, voyageur: 9, stalker: 2, interloper: 1, misery: 1 } },
    { name: 'Revolver Cartridge', chance: { pilgrim: 8, voyageur: 8, stalker: 3 } },
    { name: 'Book', chance: 5 },
  ],
};

test('gives one number for one mode, the likeliest first', () => {
  expect(lootChances(list, [SurvivalMode.Stalker])).toEqual({
    empty: { min: 85, max: 85 },
    items: [
      { name: 'Book', min: 5, max: 5 },
      { name: 'Revolver Cartridge', min: 3, max: 3 },
      { name: 'Cloth', min: 2, max: 2 },
    ],
  });
});

test('leaves out what the mode does not have', () => {
  const names = lootChances(list, [SurvivalMode.Interloper]).items.map(({ name }) => name);
  expect(names).toEqual(['Book', 'Cloth']);
});

test('gives the range over all modes when none is chosen', () => {
  const { empty, items } = lootChances(list);
  expect(empty).toEqual({ min: 40, max: 94 });
  expect(items[1]).toEqual({ name: 'Revolver Cartridge', min: 0, max: 8 });
});

test('a list that always has something is never empty', () => {
  expect(lootChances({ items: list.items }).empty).toEqual({ min: 0, max: 0 });
});
