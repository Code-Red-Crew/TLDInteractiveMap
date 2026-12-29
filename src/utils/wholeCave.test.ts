import { describe, expect, it } from 'vitest';
import type { Floor, Interior } from '../data/interiorSchema';
import type { Cave } from '../data/roomsSchema';
import { FloorKind } from '../enums/FloorKind';
import { FloorShape } from '../enums/FloorShape';
import { MarkerType } from '../enums/MarkerType';
import {
  inWholeCave,
  overNearestGround,
  squaresInside,
  wholeCave,
  wholeCaveHeights,
  wholeCaveLand,
} from './wholeCave';

const level = (id: string, at?: Floor['at']): Floor => ({
  id,
  kind: FloorKind.Ground,
  plan: { src: `interiors/cave/${id}.svg`, width: 40, height: 20 },
  at,
  stairs: [],
  markers: [
    { id: `${id}-low`, type: MarkerType.Cave, name: 'Low', x: 10, y: 10 },
    { id: `${id}-shelf`, type: MarkerType.Cave, name: 'Shelf', x: 20, y: 10 },
  ],
});

const inside = (...floors: Floor[]): Interior => ({ id: 'cave', pixelsPerMetre: 10, floors });

/** Level ground at 1 m, and one marker on a shelf at 3 m. */
const ground = (id: string): Cave => ({
  shape: FloorShape.Cave,
  id,
  columns: 2,
  rows: 2,
  heightStep: 1,
  heights: [1, 0, 0, 0],
  rims: [],
  ways: [],
  markerHeights: { [`${id}-shelf`]: 3 },
});

describe('wholeCave', () => {
  it('is only there when every level says where it is', () => {
    expect(wholeCave(inside(level('one', [0, 0, 0])))).toBeUndefined();
    expect(wholeCave(inside(level('one', [0, 0, 0]), level('two')))).toBeUndefined();
  });

  it('is as large as all levels together', () => {
    const cave = wholeCave(inside(level('one', [0, 20, 5]), level('two', [6, 0, 0])));
    expect(cave?.size).toEqual({ width: 100, height: 70 });
  });

  it('moves markers to where their level is', () => {
    const cave = wholeCave(inside(level('one', [0, 20, 5]), level('two', [6, 0, 0])));
    expect(cave && inWholeCave(cave, 'two', [{ x: 1, y: 2 }])).toEqual([{ x: 61, y: 2 }]);
    expect(cave && inWholeCave(cave, 'one', [{ x: 1, y: 2 }])).toEqual([{ x: 1, y: 52 }]);
  });

  it('knows how high markers are on each level', () => {
    const cave = wholeCave(inside(level('one', [0, 20, 5]), level('two', [6, 0, 0])));
    expect(cave && wholeCaveHeights(cave, [ground('one'), ground('two')])).toEqual({
      'one-low': 21,
      'one-shelf': 23,
      'two-low': 1,
      'two-shelf': 3,
    });
  });
});

describe('overNearestGround', () => {
  it('moves the view to the level that is there, and keeps how it looks', () => {
    const cave = wholeCave(inside(level('one', [0, 20, 0]), level('two', [6, 0, 0])));
    if (!cave) throw new Error('Both levels say where they are');
    const land = wholeCaveLand(cave, [ground('one'), ground('two')], 'two');
    const view = { target: { x: 1, y: 21, z: 1 }, distance: 9, bearing: 30, tilt: 40 };
    expect(overNearestGround(view, land)).toEqual({ ...view, target: { x: 6, y: 1, z: 1 } });
  });
});

describe('squaresInside', () => {
  it('fills the ground and leaves out pillars', () => {
    const square = (from: number, to: number): [number, number][] => [
      [from, from],
      [to, from],
      [to, to],
      [from, to],
    ];
    expect([...squaresInside([square(0, 4), square(1, 2)], 5, 5, 1)]).toEqual(
      [
        [1, 1, 1, 1, 0],
        [1, 0, 1, 1, 0],
        [1, 1, 1, 1, 0],
        [1, 1, 1, 1, 0],
        [0, 0, 0, 0, 0],
      ].flat(),
    );
  });
});
