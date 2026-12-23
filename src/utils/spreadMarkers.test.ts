import { expect, test } from 'vitest';
import type { Marker } from '../data/schema';
import { IconSize } from '../enums/IconSize';
import { MarkerType } from '../enums/MarkerType';
import { drawnMarkers } from './drawnMarkers';
import { spreadMarkers } from './spreadMarkers';

const marker = (id: number, x: number, more: Partial<Marker> = {}): Marker => ({
  id: `m${id}`,
  type: MarkerType.Tool,
  name: `Tool ${id}`,
  x,
  y: 100,
  ...more,
});
const draw = (markers: readonly Marker[]) =>
  drawnMarkers(markers, {
    iconSize: IconSize.Medium,
    foundIds: new Set(),
    selectedId: undefined,
  });

/** Where the badges end up on the screen. */
function placesOf(drawn: ReturnType<typeof draw>, zoom: number) {
  const offsets = spreadMarkers(drawn, zoom);
  return drawn.map((one) => {
    const { x, y } = offsets.get(one) ?? { x: 0, y: 0 };
    return { x: one.spot.x * 2 ** zoom + x, y: one.spot.y * 2 ** zoom + y, size: one.look.size };
  });
}
const doOverlap = (places: ReturnType<typeof placesOf>) =>
  places.some((a, i) =>
    places.slice(i + 1).some((b) => Math.abs(a.x - b.x) < a.size && Math.abs(a.y - b.y) < a.size),
  );

test.each([2, 9, 40])('%i markers on one spot no longer lie over each other', (count) => {
  const pile = draw(Array.from({ length: count }, (_, i) => marker(i, 500)));
  const places = placesOf(pile, 3);
  expect(doOverlap(places)).toBe(false);
  // They stay around their spot.
  const reach = 28 * 1.3 * (Math.sqrt(count) + 2);
  expect(places.every(({ x, y }) => Math.hypot(x - 4000, y - 800) < reach)).toBe(true);
});

test('markers with room stay where they are', () => {
  expect(spreadMarkers(draw([marker(1, 100), marker(2, 200)]), 2).size).toBe(0);
});

test('others make room for a rope climb, which stays on its rope', () => {
  const climb = { bottom: { x: 100, y: 200 }, height: 9, hasRope: true };
  const drawn = draw([marker(1, 100, { type: MarkerType.RopeClimb, climb }), marker(2, 100)]);
  const moved = [...spreadMarkers(drawn, 2).keys()].map((one) => one.marker.id);
  expect(moved).toEqual(['m2']);
});

test('opening a marker does not move the others', () => {
  const pile = Array.from({ length: 9 }, (_, i) => marker(i, 500));
  const places = (selectedId?: string) => {
    const drawn = drawnMarkers(pile, {
      iconSize: IconSize.Medium,
      foundIds: new Set(),
      selectedId,
    });
    const offsets = [...spreadMarkers(drawn, 3)];
    return new Map(
      offsets.map(
        ([
          {
            marker: { id },
          },
          offset,
        ]) => [id, offset],
      ),
    );
  };
  expect(places('m4')).toEqual(places());
});
