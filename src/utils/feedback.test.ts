import { expect, test } from 'vitest';
import { FEEDBACK_FORM_URL, FEEDBACK_PLACE_FIELD } from '../constants/feedback';
import type { Marker } from '../data/schema';
import { FloorKind } from '../enums/FloorKind';
import { MarkerType } from '../enums/MarkerType';
import { feedbackFormLink, feedbackPlace } from './feedback';
import { indoorId, type Inside } from './interiors';
import { createOwnMarkerId } from './ownMarkers';

const region = { id: 'sample-region', name: 'Sample Region' };
const cabin: Marker = { id: 'cabin', type: MarkerType.Building, name: 'Cabin', x: 1, y: 2 };
const bed: Marker = {
  id: indoorId('cabin', 'loft-bed'),
  type: MarkerType.Bed,
  name: 'Loft bed',
  x: 3,
  y: 4,
};
const floor = {
  id: 'loft',
  kind: FloorKind.Loft,
  plan: { src: 'loft.svg', width: 10, height: 10 },
  stairs: [],
  markers: [bed],
};
const inside: Inside = {
  building: cabin,
  interior: { id: 'cabin', pixelsPerMetre: 50, floors: [floor] },
  floors: [floor],
  floor,
};

test('without an open marker, the place is the region', () => {
  expect(feedbackPlace(region)).toEqual({
    names: ['Sample Region'],
    search: '?region=sample-region',
  });
});

test('an open marker is named with its region', () => {
  expect(feedbackPlace(region, cabin)).toEqual({
    names: ['Cabin', 'Sample Region'],
    search: '?region=sample-region&marker=cabin',
  });
});

test("the player's own marker is left out", () => {
  const own = { ...cabin, id: createOwnMarkerId(), name: 'My secret stash' };
  expect(feedbackPlace(region, own)).toEqual(feedbackPlace(region));
});

test('inside a building, the place is the building or the open marker in it', () => {
  expect(feedbackPlace(region, cabin, inside)).toEqual({
    names: ['Cabin', 'Sample Region'],
    search: '?region=sample-region&marker=cabin&floor=loft',
  });
  expect(feedbackPlace(region, cabin, { ...inside, item: bed })).toEqual({
    names: ['Loft bed', 'Cabin', 'Sample Region'],
    search: '?region=sample-region&marker=cabin&floor=loft&item=loft-bed',
  });
});

test('the link fills in the place, also with special characters', () => {
  const place = { names: ["Trapper's & Co", 'Lake'], search: '?region=lake&marker=trapper' };
  const link = new URL(feedbackFormLink(place, 'https://example.com/map/'));
  expect(link.origin + link.pathname).toBe(FEEDBACK_FORM_URL);
  expect([...link.searchParams]).toEqual([
    [
      FEEDBACK_PLACE_FIELD,
      "Trapper's & Co, Lake: https://example.com/map/?region=lake&marker=trapper",
    ],
  ]);
});
