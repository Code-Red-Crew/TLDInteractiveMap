import { expect, test } from 'vitest';
import { MarkerType } from '../enums/MarkerType';
import { passagesFrom } from './passages';

const entrance = (id: string, x: number, interior?: string, type = MarkerType.Cave) => ({
  id,
  type,
  interior,
  x,
  y: 0,
});
type Entrance = ReturnType<typeof entrance>;
const idsFrom = (from: Entrance, others: Entrance[]) =>
  passagesFrom(from, [from, ...others]).map((passage) => passage.map(({ id }) => id));

test('leads to the other entrance of the same cave, also when it is an exit of the region', () => {
  const others = [
    entrance('other', 5, 'hollow'),
    entrance('south', 10, 'mine', MarkerType.RegionTransition),
  ];
  expect(idsFrom(entrance('north', 0, 'mine'), others)).toEqual([['north', 'south']]);
});

test('joins each of several entrances to the nearest one', () => {
  const others = [entrance('east', 100, 'mine'), entrance('middle', 40, 'mine')];
  expect(idsFrom(entrance('west', 0, 'mine'), others)).toEqual([
    ['west', 'middle'],
    ['middle', 'east'],
  ]);
});

test('does not join houses with the same plan, or caves without one', () => {
  const house = (id: string) => entrance(id, 0, 'cabin', MarkerType.Building);
  expect(idsFrom(house('house'), [house('same-house')])).toEqual([]);
  expect(idsFrom(entrance('hollow', 0), [entrance('other-hollow', 30)])).toEqual([]);
});
