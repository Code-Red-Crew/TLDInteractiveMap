import { existsSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { MAX_IMAGE_FILE_BYTES } from '../constants/map';
import { interiorSchema } from './interiorSchema';
import { interiorIdsOf } from '../utils/regionFiles';
import { allInteriors as all, allLoot, allRegions as regions } from './allFiles';

const buildings = regions.flatMap(({ name, markers }) =>
  markers.flatMap((marker) =>
    interiorIdsOf(marker).map((interior) => ({ name: `${name}: ${marker.id}`, interior })),
  ),
);

test.each(buildings)('$name has its interior', ({ interior }) => {
  expect(all.some(({ id }) => id === interior)).toBe(true);
});

test.each(all)('$id belongs to a building on a map', ({ id }) => {
  expect(buildings.some(({ interior }) => interior === id)).toBe(true);
});

test.each(all)(
  '$id: every plan exists and is small enough to load on a phone',
  ({ id, floors, rooms }) => {
    for (const { plan } of floors) {
      expect(existsSync(`public/${plan.src}`), plan.src).toBe(true);
      expect(statSync(`public/${plan.src}`).size).toBeLessThanOrEqual(MAX_IMAGE_FILE_BYTES);
    }
    expect(readdirSync(`public/interiors/${id}`)).toHaveLength(
      floors.length + (rooms === undefined ? 0 : 1),
    );
  },
);

test.each(all.filter(({ floors }) => floors.length > 1))(
  '$id: stairs go both ways',
  ({ floors }) => {
    for (const { id, stairs } of floors) {
      for (const { to } of stairs) {
        const back = floors
          .find((floor) => floor.id === to)
          ?.stairs.some((other) => other.to === id);
        expect(back, `${to} to ${id}`).toBe(true);
      }
    }
  },
);

const doors = all.flatMap(({ id, floors }) =>
  floors.flatMap(({ markers }) =>
    markers.flatMap(({ id: door, opens }) =>
      opens ? [{ name: `${id}: ${door}`, id, opens }] : [],
    ),
  ),
);

test.each(doors)('$name leads to a place that exists', ({ id, opens: { place, spot } }) => {
  const entrance =
    place &&
    regions
      .find(({ id: region }) => region === place.region)
      ?.markers.find(({ id: marker }) => marker === place.marker);
  if (place) expect(entrance, place.marker).toBeDefined();
  if (!spot) return;
  const behind = all.find((interior) => interior.id === (place ? entrance?.interior : id));
  const floor = behind?.floors.find(({ id: floorId }) => floorId === spot.floorId);
  expect(floor?.markers.some(({ id: item }) => item === spot.itemId)).toBe(true);
});

test('every container has its loot list, and every list is used', () => {
  const markers = [...regions, ...all.flatMap(({ floors }) => floors)].flatMap(
    (place) => place.markers,
  );
  const named = new Set(markers.flatMap(({ loot }) => loot ?? []));
  expect([...named].sort()).toEqual(Object.keys(allLoot).sort());
});

describe('interiorSchema', () => {
  const plan = { src: 'interiors/test/ground.svg', width: 100, height: 100 };
  const marker = { id: 'stove', type: 'stove', name: 'Stove', x: 10, y: 10 };
  const ground = { id: 'ground', kind: 'ground', plan, stairs: [], markers: [marker] };
  const loft = { ...ground, id: 'loft', kind: 'loft', markers: [] };
  const check = (...floors: object[]) =>
    interiorSchema.safeParse({ id: 'test', pixelsPerMetre: 50, floors }).success;

  test('accepts floors joined by stairs', () => {
    expect(check({ ...loft, stairs: [{ to: 'ground', x: 1, y: 1 }] }, ground)).toBe(true);
  });

  test.each([
    ['no floors', []],
    ['two floors with one id', [ground, { ...ground, markers: [] }]],
    ['stairs to a floor that is not there', [{ ...ground, stairs: [{ to: 'attic', x: 1, y: 1 }] }]],
    ['stairs to their own floor', [{ ...ground, stairs: [{ to: 'ground', x: 1, y: 1 }] }]],
    ['stairs outside the plan', [{ ...loft, stairs: [{ to: 'ground', x: 101, y: 1 }] }, ground]],
    ['markers outside the plan', [{ ...ground, markers: [{ ...marker, y: 101 }] }]],
    ['one marker id on two floors', [{ ...loft, markers: [marker] }, ground]],
    ['a plan outside interiors/', [{ ...ground, plan: { ...plan, src: 'maps/ground.svg' } }]],
  ])('rejects %s', (_, floors) => {
    expect(check(...floors)).toBe(false);
  });
});
