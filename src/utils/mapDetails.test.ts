import { expect, test } from 'vitest';
import { MarkerType } from '../enums/MarkerType';
import { text } from '../text_resources';
import { mapDetails } from './mapDetails';

test('says what is on a map, its places and where its exits lead', () => {
  const exits = [
    { id: 'road', name: 'Road', leadsTo: [{ region: 'hill', name: 'Hill', through: [] }] },
  ];
  const markers = [
    { type: MarkerType.Cave },
    { type: MarkerType.Cave },
    { type: MarkerType.Stick },
  ];
  const places = [{ name: 'Old Camp', x: 1, y: 1 }];
  expect(mapDetails({ exits }, { markers, places })).toEqual([
    text.pages.contents([{ name: text.types[MarkerType.Cave], count: 2 }]),
    text.pages.places(['Old Camp']),
    text.pages.exits(['Hill']),
  ]);
});

test('leaves out what a map does not have', () => {
  expect(mapDetails({ exits: [] }, { markers: [], places: [] })).toEqual([]);
});
