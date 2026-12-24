import { expect, test } from 'vitest';
import type { MarkerLayout } from '../data/schema';
import { SurvivalMode } from '../enums/SurvivalMode';
import { layoutChances } from './layoutChances';

const { Pilgrim, Voyageur, Stalker, Interloper, Misery } = SurvivalMode;
const stocked: MarkerLayout = {
  interior: 'stocked',
  name: 'Stocked',
  chance: { [Voyageur]: 11, [Stalker]: 11 },
};
const empty: MarkerLayout = {
  interior: 'empty',
  name: 'Empty',
  chance: { [Pilgrim]: 11, [Voyageur]: 11, [Stalker]: 11, [Interloper]: 22, [Misery]: 22 },
};

test('without a mode, says which modes can have a layout and where its chance differs', () => {
  expect(layoutChances([stocked, empty], undefined)).toEqual([
    { layout: stocked, percents: [{ count: 11, modes: [] }], onlyIn: [Voyageur, Stalker] },
    {
      layout: empty,
      percents: [
        { count: 11, modes: [Pilgrim, Voyageur, Stalker] },
        { count: 22, modes: [Interloper, Misery] },
      ],
      onlyIn: [],
    },
  ]);
});

test('with a mode, leaves out the layouts that it never has', () => {
  expect(layoutChances([stocked, empty], Interloper)).toEqual([
    { layout: empty, percents: [{ count: 22, modes: [] }], onlyIn: [] },
  ]);
});
