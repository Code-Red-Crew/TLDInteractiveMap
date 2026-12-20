import { expect, test } from 'vitest';
import type { Marker, Region } from '../data/schema';
import { MarkerType } from '../enums/MarkerType';
import { findSelection, selectionSearch } from './selection';

const cave: Marker = { id: 'cave', type: MarkerType.Cave, name: 'Cave', x: 0, y: 0 };
const image = { src: 'maps/test.webp', width: 100, height: 100 };
const first: Region = { id: 'first', name: 'First', image, markers: [cave] };
const second: Region = { id: 'second', name: 'Second', image, markers: [cave] };
const regions = [first, second];

test('reads back the link it creates', () => {
  expect(findSelection(selectionSearch('second', 'cave'), regions)).toEqual({
    region: second,
    marker: cave,
  });
  expect(findSelection(selectionSearch('second'), regions)).toEqual({ region: second });
});

test.each([
  ['no parameters', ''],
  ['an unknown region', '?region=nope'],
  ['a marker of an unknown region', '?region=nope&marker=cave'],
  ['a marker without a region', '?marker=cave'],
  ['an unknown marker', '?region=first&marker=nope'],
])('shows the first region and no marker for %s', (_, search) => {
  expect(findSelection(search, regions)).toEqual({ region: first });
});

test('finds nothing when there are no regions', () => {
  expect(findSelection('', [])).toBeUndefined();
});
