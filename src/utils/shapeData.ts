import type { ShapeData } from '../data/editsSchema';
import type {
  TerrainHouse,
  TerrainModel,
  TerrainThing,
  TerrainTreeKind,
} from '../data/terrainSchema';
import { THING_NUMBERS, TREE_NUMBERS } from '../constants/terrainShapes';
import { NOT_IN_PALETTE } from '../constants/workshop';
import { EditLayer } from '../enums/EditLayer';
import type { EditItem, MapParts } from '../types/editItem';
import { inGroups, movedThings, shiftBetween } from './moveShapes';

/** A shape of some map or floor, to put another one like it somewhere. */
export interface PaletteShape {
  /** Not used twice in a list. */
  id: string;
  /** What it is, where that is known: loot has the name of its marker. */
  name?: string;
  layer: EditLayer;
  /** The item to copy. Left out for what belongs to one marker, or to another map. */
  item?: EditItem;
  /** Its shape by itself. Made when it is needed: a map has hundreds. */
  data: () => ShapeData;
}

/** Where a shape stands, in the numbers of a thing: see `thingSchema`. */
interface ShapePlace {
  of: number;
  place: readonly number[];
}

const placesOf = (things: readonly TerrainThing[]): ShapePlace[] =>
  things.flatMap(({ of, places }) =>
    inGroups(places, THING_NUMBERS).map((place) => ({ of, place })),
  );

/** `metresPerPixel` is that of its map: the middle of a building is in pixels. */
const placesOfHouses = (houses: readonly TerrainHouse[], metresPerPixel: number): ShapePlace[] =>
  houses.flatMap(({ box, model }) => {
    if (!model) return [];
    const [x, y, z] = model.at;
    const pixel = 100 * metresPerPixel;
    // Things turn the other way.
    return [
      {
        of: model.of,
        place: [box[0] * pixel + x, y, box[1] * pixel + z, -model.turn, 0, 0, 100, 100, 100],
      },
    ];
  });

const placesOfTrees = (trees: readonly TerrainTreeKind[]): ShapePlace[] =>
  trees.flatMap(({ near, places }) =>
    inGroups(places, TREE_NUMBERS).map(([x = 0, y = 0, z = 0, size = 0, wide = 0, turn = 0]) => {
      const across = (size * wide) / 1000;
      return { of: near, place: [x * 10, y * 10, z * 10, -turn, 0, 0, across, size / 10, across] };
    }),
  );

/** The shape around its own middle, with only the models that it needs. */
function dataOf(
  places: readonly ShapePlace[],
  { x, y, height = 0 }: EditItem['placement'],
  models: readonly TerrainModel[],
  metresPerPixel: number,
): ShapeData {
  const used = [...new Set(places.map(({ of }) => of))];
  const pixel = 100 * metresPerPixel;
  const middle = [x * pixel, height * 100, y * pixel];
  return {
    models: used.flatMap((of) => models[of] ?? []),
    places: places.map(({ of, place }) => ({
      of: used.indexOf(of),
      places: place.map((number, index) => Math.round(number - (middle[index] ?? 0))),
    })),
  };
}

type Shown = Pick<Partial<MapParts>, 'houses' | 'things' | 'walls' | 'trees'>;

/** Every shape of a map or floor once. `canCopy` is for the open one: there, a copy says what it is a copy of. */
export function paletteOf(
  items: readonly EditItem[],
  models: readonly TerrainModel[],
  metresPerPixel: number,
  canCopy: boolean,
): PaletteShape[] {
  const shapes = new Map<string, PaletteShape>();
  const add = (
    item: EditItem,
    parts: () => Shown,
    look: string,
    isWhole: boolean,
    name?: string,
  ) => {
    const id = `${item.layer}/${look}`;
    if (shapes.has(id)) return;
    shapes.set(id, {
      id,
      name,
      layer: item.layer,
      ...(canCopy && isWhole && { item }),
      data: () => {
        const { houses = [], things = [], walls = [], trees = [] } = parts();
        const places = [
          ...placesOf([...things, ...walls]),
          ...placesOfHouses(houses, metresPerPixel),
          ...placesOfTrees(trees),
        ];
        return dataOf(places, item.placement, models, metresPerPixel);
      },
    });
  };

  for (const item of items) {
    const whole = () => item.at(item.placement, item.key);
    if (item.layer === EditLayer.Markers) {
      const things = whole().loot?.flatMap((one) => one.things) ?? [];
      const look = [...new Set(things.map(({ of }) => of))].join('+');
      if (look) add(item, () => ({ things }), look, false, item.name);
    } else if (item.layer === EditLayer.Burnable) {
      const [one] = whole().burnable ?? [];
      if (!one) continue;
      add(item, () => one.standing, `${item.look}/standing`, false);
      add(item, () => one.burnt, `${item.look}/burnt`, false);
    } else if (!NOT_IN_PALETTE.has(item.layer) && !whole().vehicles) {
      add(item, whole, item.look, true);
    }
  }
  return [...shapes.values()];
}

/** Makes items of shapes that a map did not have. Adds their models to those of the map, each one once. */
export function shapeMaker(models: TerrainModel[]) {
  let known: Map<string, number> | undefined;
  const indexOf = (model: TerrainModel) => {
    known ??= new Map(models.map((one, index) => [JSON.stringify(one), index]));
    const text = JSON.stringify(model);
    const index = known.get(text) ?? models.push(model) - 1;
    known.set(text, index);
    return index;
  };

  return (
    key: string,
    shape: ShapeData,
    name: string | undefined,
    metresPerPixel: number,
  ): EditItem => {
    const placement = { x: 0, y: 0, height: 0, turn: 0, scale: 1 };
    const indexes = shape.models.map(indexOf);
    return {
      layer: EditLayer.Things,
      key,
      placement,
      name,
      look: key,
      at: (to) => {
        const shift = shiftBetween(placement, to, metresPerPixel);
        return {
          things: shape.places.map(({ of, places }) => ({
            of: indexes[of] ?? 0,
            places: movedThings(shift, places),
          })),
        };
      },
    };
  };
}
