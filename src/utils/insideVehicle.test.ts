import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { expect, test } from 'vitest';
import { FloorShape } from '../enums/FloorShape';
import { VehicleInside } from '../enums/VehicleInside';
import { insideVehicle } from './insideVehicle';
import { flatLand } from './land';

const land = flatLand({ width: 1000, height: 1000 }, 50);
const extent = (vehicle: VehicleInside, turn: number) => {
  const data = insideVehicle(
    { shape: FloorShape.Vehicle, id: 'ground', vehicle, middle: [500, 500], turn },
    land,
  );
  const along = (offset: number) =>
    [...data].filter((_, index) => index % CORNER_NUMBERS === offset);
  const size = (offset: number) => Math.max(...along(offset)) - Math.min(...along(offset));
  return {
    wide: size(0),
    deep: size(2),
    top: Math.max(...along(1)),
    isFinite: data.every(Number.isFinite),
  };
};

test.each(Object.values(VehicleInside))('a %s can be drawn, low enough to see into', (vehicle) => {
  const { wide, deep, top, isFinite } = extent(vehicle, 0);
  expect(isFinite).toBe(true);
  expect(Math.min(wide, deep)).toBeGreaterThan(1.5);
  expect(top).toBeLessThan(2);
});

test('turns as its flat drawing does', () => {
  const [upright, turned] = [extent(VehicleInside.Wagon, 0), extent(VehicleInside.Wagon, -90)];
  expect(upright.deep).toBeGreaterThan(upright.wide);
  expect(turned.wide).toBeCloseTo(upright.deep, 1);
  expect(turned.deep).toBeCloseTo(upright.wide, 1);
});
