import { expect, test } from 'vitest';
import { SURVIVAL_MODES } from '../constants/modes';
import { MarkerType } from '../enums/MarkerType';
import { SurvivalMode } from '../enums/SurvivalMode';
import { draftToMarker, markerProblems, type MarkerDraft } from './markerDraft';
import type { Region } from './schema';

const draft: MarkerDraft = {
  id: 'cave',
  type: MarkerType.Cave,
  name: ' Cave ',
  description: ' ',
  modes: new Set(SURVIVAL_MODES),
  x: 10,
  y: 20,
};
const region: Region = {
  id: 'test',
  name: 'Test',
  image: { src: 'maps/test.webp', width: 100, height: 100 },
  places: [],
  markers: [],
};

test('leaves out an empty description and modes that cover everything', () => {
  expect(draftToMarker(draft)).toEqual({ id: 'cave', type: 'cave', name: 'Cave', x: 10, y: 20 });
});

test('keeps a description and limited modes, in their usual order', () => {
  const modes = new Set([SurvivalMode.Stalker, SurvivalMode.Pilgrim]);
  const marker = draftToMarker({ ...draft, description: 'Cold', modes });
  expect(marker).toMatchObject({ description: 'Cold', modes: ['pilgrim', 'stalker'] });
});

test('accepts a valid marker', () => {
  expect(markerProblems(region, draftToMarker(draft))).toEqual([]);
});

test.each([
  ['a missing name', { name: '' }, /^name: /],
  ['a bad id', { id: 'Not Ok' }, /^id: /],
  ['no modes', { modes: new Set<SurvivalMode>() }, /^modes: /],
  ['a position outside the image', { x: 101 }, /outside/],
])('reports %s', (_, change, problem) => {
  const problems = markerProblems(region, draftToMarker({ ...draft, ...change }));
  expect(problems).toEqual([expect.stringMatching(problem)]);
});

test('reports an id that the region already has', () => {
  const marker = draftToMarker(draft);
  expect(markerProblems({ ...region, markers: [marker] }, marker)).toEqual([
    expect.stringContaining('duplicate'),
  ]);
});
