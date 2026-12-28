import {
  BUILDING_SIZES as SIZES,
  PIECE_NUMBERS,
  SHAPE_COLORS,
  TENTHS_IN_RADIANS,
  WHEEL_NUMBERS,
  WHEEL_SIDES,
} from '../constants/terrainShapes';
import type {
  TerrainBands,
  TerrainBlock,
  TerrainHouse,
  TerrainHull,
  TerrainModel,
  TerrainPaint,
  TerrainRound,
} from '../data/terrainSchema';
import { BlockRoof } from '../enums/BlockRoof';
import { Pattern } from '../enums/Pattern';
import type { Position3 } from '../types/space';
import { around } from './shapeParts';
import { ShapeFrame } from './shapeFrame';
import type { Paint, ShapeMesh, Tone } from './shapeMesh';

/** The lowest and the highest land under a box of the map. */
export type GroundUnder = (box: TerrainBlock['box']) => { low: number; high: number };

/** A colour that is one number, with its pattern. */
export const readPaint = ([color, pattern, strength]: TerrainPaint): Paint => ({
  color: [(color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255],
  pattern,
  strength: strength / 100,
});

/** From the back to the front of a block: how far from its middle, and how high its roof is there. */
type Profile = readonly (readonly [across: number, height: number])[];

function profileOf({ roof, eaves, ridge = eaves }: TerrainBlock, width: number): Profile {
  const half = width / 2;
  if (roof === BlockRoof.Gable) {
    return [
      [-half, eaves],
      [0, ridge],
      [half, eaves],
    ];
  }
  if (roof === BlockRoof.Shed) {
    return [
      [-half, ridge],
      [half, eaves],
    ];
  }
  if (roof === BlockRoof.Arch) {
    return Array.from({ length: SIZES.archParts + 1 }, (_, part) => {
      const angle = (part / SIZES.archParts) * Math.PI;
      return [-Math.cos(angle) * half, eaves + Math.sin(angle) * (ridge - eaves)] as const;
    });
  }
  return [
    [-half, eaves],
    [half, eaves],
  ];
}

/** How high a roof is at a distance from the middle. */
function heightAt(profile: Profile, across: number): number {
  const next = Math.max(
    1,
    profile.findIndex(([at]) => at >= across),
  );
  const [from, to] = [profile[next - 1], profile[next]];
  if (!from || !to) return profile[0]?.[1] ?? 0;
  const part = Math.min(Math.max((across - from[0]) / (to[0] - from[0] || 1), 0), 1);
  return from[1] + (to[1] - from[1]) * part;
}

/** Spots along a wall between which its top is straight and in one band. */
function cutsAlong(profile: Profile, [from, to]: readonly [number, number], heights: number[]) {
  const cuts = [from, to, ...profile.map(([across]) => across)];
  profile.slice(1).forEach(([across, height], index) => {
    const [before, low] = profile[index] ?? [across, height];
    for (const at of heights) {
      if ((at - low) * (at - height) < 0) {
        cuts.push(before + ((across - before) * (at - low)) / (height - low));
      }
    }
  });
  return cuts.filter((cut) => cut >= from && cut <= to).sort((a, b) => a - b);
}

type Spot = (along: number, y: number) => Position3;

/** One wall with a paint for each of its bands. `at` gives the spots of it, going clockwise around the building. */
function addWall(
  mesh: ShapeMesh,
  at: Spot,
  span: readonly [number, number],
  profile: Profile,
  bottom: number,
  bands: TerrainBands,
) {
  let low = bottom;
  for (const [upper, ...paint] of bands) {
    const high = upper ?? Infinity;
    if (high <= low) continue;
    const cuts = cutsAlong(profile, span, [low, high]);
    cuts.slice(1).forEach((end, index) => {
      const start = cuts[index] ?? end;
      if (end - start < 0.001) return;
      const topOf = (along: number) => Math.min(Math.max(heightAt(profile, along), low), high);
      const [from, to] = [topOf(start), topOf(end)];
      if (from <= low && to <= low) return;
      mesh.quad(at(start, low), at(start, from), at(end, to), at(end, low), readPaint(paint));
    });
    low = high;
  }
}

function addRoof(
  frame: ShapeFrame,
  block: TerrainBlock,
  size: readonly [number, number],
  tone: Tone,
) {
  const { mesh } = frame;
  const [half, halfWidth] = [size[0] / 2, size[1] / 2];
  const { eaves, ridge = eaves, roof } = block;
  const thick = Math.min(SIZES.roof, Math.min(...size) * 0.08);
  if (roof === BlockRoof.Hip) {
    frame.box(around(size[0]), around(size[1]), [eaves - thick, eaves], tone);
    const taper = Math.min(half, halfWidth) - 0.02;
    frame.box(around(size[0]), around(size[1]), [eaves, ridge], tone, tone, taper);
    return;
  }
  const profile = profileOf(block, size[1]);
  profile.slice(1).forEach(([to, toHeight], index) => {
    const [from, fromHeight] = profile[index] ?? [to, toHeight];
    const top = (u: number, isEnd: boolean, lower = 0) =>
      frame.at(u, isEnd ? to : from, (isEnd ? toHeight : fromHeight) - lower);
    mesh.quad(top(-half, false), top(-half, true), top(half, true), top(half, false), tone);
    mesh.quad(
      top(half, false, thick),
      top(half, true, thick),
      top(-half, true, thick),
      top(-half, false, thick),
      tone,
    );
    mesh.quad(
      top(half, false, thick),
      top(half, false),
      top(half, true),
      top(half, true, thick),
      tone,
    );
    mesh.quad(
      top(-half, true, thick),
      top(-half, true),
      top(-half, false),
      top(-half, false, thick),
      tone,
    );
  });
  const [back, front] = [profile[0]?.[1] ?? eaves, profile.at(-1)?.[1] ?? eaves];
  mesh.quad(
    frame.at(-half, -halfWidth, back - thick),
    frame.at(-half, -halfWidth, back),
    frame.at(half, -halfWidth, back),
    frame.at(half, -halfWidth, back - thick),
    tone,
  );
  mesh.quad(
    frame.at(half, halfWidth, front - thick),
    frame.at(half, halfWidth, front),
    frame.at(-half, halfWidth, front),
    frame.at(-half, halfWidth, front - thick),
    tone,
  );
}

/** How high the roof of a block is at a spot of it. */
function roofAt(block: TerrainBlock, [length, width]: readonly [number, number], profile: Profile) {
  const { eaves, ridge = eaves, roof } = block;
  const short = Math.min(length, width) / 2;
  return (u: number, v: number) => {
    if (roof !== BlockRoof.Hip) return heightAt(profile, v);
    const inside = Math.min(length / 2 - Math.abs(u), width / 2 - Math.abs(v), short);
    return eaves + ((ridge - eaves) * inside) / short;
  };
}

/** Snow that lies on a part of a roof, with an edge that goes between the spots of the grid that have some and those that do not. */
function addSnow(
  frame: ShapeFrame,
  { paint, across, grid }: NonNullable<TerrainBlock['snow']>,
  [length, width]: readonly [number, number],
  heightOf: (u: number, v: number) => number,
) {
  const rows = grid.length / across;
  const tone = readPaint(paint);
  const amountAt = (column: number, row: number) =>
    Number(grid[row * across + column] ?? 0) - SIZES.leastSnow;
  const spot = (column: number, row: number): Position3 => {
    const u = (column / (across - 1) - 0.5) * length;
    const v = (row / (rows - 1) - 0.5) * width;
    return frame.at(u, v, heightOf(u, v) + SIZES.snow);
  };
  for (let row = 0; row < rows - 1; row++) {
    for (let column = 0; column < across - 1; column++) {
      const corners = [
        [column, row],
        [column, row + 1],
        [column + 1, row + 1],
        [column + 1, row],
      ] as const;
      // Its corners that have snow, and the spots between them where it ends.
      const outline = corners.flatMap((from, index) => {
        const to = corners[(index + 1) % 4] ?? from;
        const [here, there] = [amountAt(...from), amountAt(...to)];
        const part = here / (here - there);
        const edge = [
          from[0] + (to[0] - from[0]) * part,
          from[1] + (to[1] - from[1]) * part,
        ] as const;
        return [...(here > 0 ? [from] : []), ...(here > 0 !== there > 0 ? [edge] : [])];
      });
      const [first, ...others] = outline.map((at) => spot(...at));
      others.slice(1).forEach((corner, index) => {
        const before = others[index];
        if (first && before) frame.mesh.triangle(first, before, corner, tone);
      });
    }
  }
}

function addBlock(
  mesh: ShapeMesh,
  block: TerrainBlock,
  metresPerPixel: number,
  groundUnder: GroundUnder,
) {
  const { box, walls, cover, eaves, ridge = eaves, roof } = block;
  const [length, width] = [box[2] * metresPerPixel, box[3] * metresPerPixel];
  const frame = new ShapeFrame(mesh, {
    x: box[0] * metresPerPixel,
    z: box[1] * metresPerPixel,
    angle: box[4],
  });
  const bottom = block.base ?? groundUnder(box).low - SIZES.below;
  const [front, left, back, right] = walls;
  const insetOf = (wall: TerrainBlock['walls'][number] | undefined) => wall?.inset ?? SIZES.inset;
  const [half, halfWidth] = [length / 2, width / 2];
  const profile = profileOf(block, width);
  /** The top of a wall that is as high all along. */
  const levelAt = (inset: number, across: number): Profile => {
    const rise = ((ridge - eaves) * Math.min(inset, halfWidth, half)) / Math.min(half, halfWidth);
    const height = roof === BlockRoof.Hip ? eaves + rise : heightAt(profile, across);
    return [
      [-half, height],
      [half, height],
    ];
  };
  const acrossOf = (inset: number): Profile =>
    roof === BlockRoof.Hip
      ? levelAt(inset, 0).map(([at, y]) => [Math.sign(at) * halfWidth, y])
      : profile;
  const [fromU, toU] = [insetOf(left) - half, half - insetOf(right)];
  const [fromV, toV] = [insetOf(back) - halfWidth, halfWidth - insetOf(front)];
  if (back) {
    addWall(
      mesh,
      (u, y) => frame.at(u, fromV, y),
      [fromU, toU],
      levelAt(back.inset, fromV),
      bottom,
      back.bands,
    );
  }
  if (front) {
    // The other way along, so that its outer side is the one that is lit.
    addWall(
      mesh,
      (u, y) => frame.at(-u, toV, y),
      [-toU, -fromU],
      levelAt(front.inset, toV),
      bottom,
      front.bands,
    );
  }
  if (right) {
    addWall(
      mesh,
      (v, y) => frame.at(toU, v, y),
      [fromV, toV],
      acrossOf(right.inset),
      bottom,
      right.bands,
    );
  }
  if (left) {
    const mirrored = acrossOf(left.inset)
      .map(([v, y]) => [-v, y] as const)
      .reverse();
    addWall(mesh, (v, y) => frame.at(fromU, -v, y), [-toV, -fromV], mirrored, bottom, left.bands);
  }
  const size = [length, width] as const;
  addRoof(frame, block, size, cover ? readPaint(cover) : SHAPE_COLORS.snow);
  if (block.snow) addSnow(frame, block.snow, size, roofAt(block, size, profile));
}

/** Beams, boards, windows and doors: `PIECE_NUMBERS` numbers for each, as in the files of the 3D maps. */
function addPieces(mesh: ShapeMesh, pieces: readonly number[], origin: { x: number; z: number }) {
  for (let i = 0; i < pieces.length; i += PIECE_NUMBERS) {
    const [x = 0, y = 0, z = 0, length = 0, height = 0, depth = 0, yaw = 0, pitch = 0, roll = 0] =
      pieces.slice(i, i + 9);
    const [color = 0, made = 0] = pieces.slice(i + 9, i + PIECE_NUMBERS);
    const [cosYaw, sinYaw] = [Math.cos(yaw * TENTHS_IN_RADIANS), Math.sin(yaw * TENTHS_IN_RADIANS)];
    const [cosPitch, sinPitch] = [
      Math.cos(pitch * TENTHS_IN_RADIANS),
      Math.sin(pitch * TENTHS_IN_RADIANS),
    ];
    const [cosRoll, sinRoll] = [
      Math.cos(roll * TENTHS_IN_RADIANS),
      Math.sin(roll * TENTHS_IN_RADIANS),
    ];
    const level = [-sinYaw, 0, cosYaw] as const;
    const steep = [-cosYaw * sinPitch, cosPitch, -sinYaw * sinPitch] as const;
    const along = [cosYaw * cosPitch, sinPitch, sinYaw * cosPitch] as const;
    const at = (a: number, b: number, c: number): Position3 => {
      const [up, out] = [b * cosRoll - c * sinRoll, b * sinRoll + c * cosRoll];
      const spot = (axis: 0 | 1 | 2) =>
        (a * length * along[axis] + up * steep[axis] + out * level[axis]) / 200;
      return {
        x: origin.x + x / 100 + spot(0),
        y: y / 100 + spot(1),
        z: origin.z + z / 100 + spot(2),
      };
    };
    const pattern = Math.floor(made / 100);
    mesh.solid((a, b, c) => at(a, b * height, c * depth), readPaint([color, pattern, made % 100]));
  }
}

/** `WHEEL_NUMBERS` numbers for each, as in the files of the 3D maps. */
function addWheels(mesh: ShapeMesh, wheels: readonly number[], origin: { x: number; z: number }) {
  for (let i = 0; i < wheels.length; i += WHEEL_NUMBERS) {
    const [x = 0, y = 0, z = 0, radius = 0, width = 0, axle = 0, color = 0, made = 0] =
      wheels.slice(i, i + WHEEL_NUMBERS);
    const turn = axle * TENTHS_IN_RADIANS;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const at = (part: number, reach: number, side: number): Position3 => {
      const angle = (part / WHEEL_SIDES) * 2 * Math.PI;
      const [out, up] = [(side * width) / 2, Math.sin(angle) * radius * reach];
      const across = Math.cos(angle) * radius * reach;
      return {
        x: origin.x + (x + out * cos - across * sin) / 100,
        y: (y + up) / 100,
        z: origin.z + (z + out * sin + across * cos) / 100,
      };
    };
    const pattern = Math.floor(made / 100);
    const tone = readPaint([color, pattern, made % 100]);
    for (let part = 0; part < WHEEL_SIDES; part++) {
      mesh.quad(at(part, 1, -1), at(part, 1, 1), at(part + 1, 1, 1), at(part + 1, 1, -1), tone);
      mesh.triangle(at(part, 1, 1), at(0, 0, 1), at(part + 1, 1, 1), tone);
      mesh.triangle(at(part + 1, 1, -1), at(0, 0, -1), at(part, 1, -1), tone);
    }
  }
}

/** The body of a plane, a car or a boat: a skin over its rings, closed at both ends. */
function addHull(
  mesh: ShapeMesh,
  { around: count, spots, colors }: TerrainHull,
  origin: { x: number; z: number },
) {
  const spotAt = (ring: number, part: number): Position3 | undefined => {
    const [x = -1, y = -1, z = -1] = spots.slice(3 * (ring * count + (part % count))).slice(0, 3);
    if (x === -1 && y === -1 && z === -1) return undefined;
    return { x: origin.x + x / 100, y: y / 100, z: origin.z + z / 100 };
  };
  const toneAt = (ring: number, part: number) => {
    const color = colors[ring * count + part] ?? -1;
    return color < 0 ? undefined : readPaint([color, Pattern.Plain, SIZES.hullStrength]);
  };
  const last = colors.length / count;
  for (let part = 0; part < count; part++) {
    for (let ring = 0; ring < last; ring++) {
      const tone = toneAt(ring, part);
      const [a, b, c, d] = [
        spotAt(ring, part),
        spotAt(ring + 1, part),
        spotAt(ring + 1, part + 1),
        spotAt(ring, part + 1),
      ];
      if (tone && a && b && c && d) mesh.quad(a, b, c, d, tone);
    }
  }
  for (const [ring, field] of [
    [0, 0],
    [last, last - 1],
  ] as const) {
    const known = Array.from({ length: count }, (_, part) => spotAt(ring, part)).filter(
      (spot) => spot !== undefined,
    );
    const middle = known.reduce(
      (sum, { x, y, z }) => ({
        x: sum.x + x / known.length,
        y: sum.y + y / known.length,
        z: sum.z + z / known.length,
      }),
      { x: 0, y: 0, z: 0 },
    );
    known.forEach((from, index) => {
      const to = known[(index + 1) % known.length] ?? from;
      const tone = toneAt(field, index % count);
      if (!tone) return;
      if (ring === 0) mesh.triangle(from, to, middle, tone);
      else mesh.triangle(to, from, middle, tone);
    });
  }
}

/** Rings on top of each other, such as those of a tank or a lighthouse. */
function addRound(
  mesh: ShapeMesh,
  { at, levels, bands, top }: TerrainRound,
  origin: { x: number; z: number },
) {
  const { roundSides: sides } = SIZES;
  const [x, z] = [origin.x + at[0] / 100, origin.z + at[1] / 100];
  const known = levels.map(([height, radius]) => [height / 100, radius / 100] as const);
  // A ring ends where its colour does.
  const edges = bands.flatMap(([upper]) => (upper === null ? [] : [upper]));
  const [lowest, last] = [known[0], known.at(-1)];
  if (!lowest || !last) return;
  const rings = [
    ...known,
    ...edges
      .filter((edge) => edge > lowest[0] && edge < last[0])
      .map((edge) => [edge, heightAt(known, edge)] as const),
  ].sort((a, b) => a[0] - b[0]);
  const spot = (part: number, [height, radius]: readonly [number, number]): Position3 => {
    const angle = (part / sides) * 2 * Math.PI;
    return { x: x + Math.cos(angle) * radius, y: height, z: z + Math.sin(angle) * radius };
  };
  rings.slice(1).forEach((upper, index) => {
    const lower = rings[index] ?? upper;
    const isLevel = Math.abs(upper[1] - lower[1]) > 1.4 * Math.abs(upper[0] - lower[0]);
    const middle = (upper[0] + lower[0]) / 2;
    const [, ...side] = bands.find(([edge]) => edge === null || edge >= middle) ?? [null, ...top];
    for (let part = 0; part < sides; part++) {
      mesh.quad(
        spot(part, lower),
        spot(part, upper),
        spot(part + 1, upper),
        spot(part + 1, lower),
        readPaint(isLevel ? top : side),
      );
    }
  });
  const middle = { x, y: last[0], z };
  for (let part = 0; part < sides; part++) {
    mesh.triangle(spot(part, last), middle, spot(part + 1, last), readPaint(top));
  }
}

/** A building that nobody has measured: walls and a flat roof. */
function addShed(
  mesh: ShapeMesh,
  box: TerrainBlock['box'],
  metresPerPixel: number,
  { low, high }: { low: number; high: number },
) {
  const frame = new ShapeFrame(mesh, {
    x: box[0] * metresPerPixel,
    z: box[1] * metresPerPixel,
    angle: box[4],
  });
  const [length, width] = [box[2] * metresPerPixel, box[3] * metresPerPixel];
  frame.box(
    around(length),
    around(width),
    [low - SIZES.below, high + SIZES.shed],
    SHAPE_COLORS.woodDark,
    SHAPE_COLORS.snow,
  );
}

/** Draws a shape of the map. `place` says where a spot of it is, which it gets in metres from the middle of the shape. */
export function addModel(
  mesh: ShapeMesh,
  { spots, sides }: TerrainModel,
  place: (x: number, y: number, z: number) => Position3,
  wall = 0,
) {
  const placed = Array.from({ length: spots.length / 3 }, (_, i) =>
    place((spots[3 * i] ?? 0) / 100, (spots[3 * i + 1] ?? 0) / 100, (spots[3 * i + 2] ?? 0) / 100),
  );
  for (const { color, corners } of sides) {
    const tone = { ...readPaint([color, Pattern.Plain, 0]), wall };
    for (let i = 0; i < corners.length; i += 3) {
      const [a, b, c] = [corners[i], corners[i + 1], corners[i + 2]].map((at = 0) => placed[at]);
      if (a && b && c) mesh.triangle(a, b, c, tone);
    }
  }
}

/** A building of what was measured in the game: blocks with roofs, parts that are boxes, and what is round. */
export function addBuilding(
  mesh: ShapeMesh,
  { box, blocks = [], pieces = [], rounds = [], hulls = [], wheels = [], model }: TerrainHouse,
  metresPerPixel: number,
  groundUnder: GroundUnder,
  models: readonly TerrainModel[] = [],
) {
  const origin = { x: box[0] * metresPerPixel, z: box[1] * metresPerPixel };
  const parts = [blocks, pieces, rounds, hulls, wheels];
  const shape = model && models[model.of];
  if (!shape && parts.every(({ length }) => length === 0)) {
    addShed(mesh, box, metresPerPixel, groundUnder(box));
  }
  for (const block of blocks) addBlock(mesh, block, metresPerPixel, groundUnder);
  addPieces(mesh, pieces, origin);
  for (const round of rounds) addRound(mesh, round, origin);
  for (const hull of hulls) addHull(mesh, hull, origin);
  if (model && shape) {
    const [x, y, z] = model.at;
    const angle = model.turn / 10;
    const frame = new ShapeFrame(mesh, { x: origin.x + x / 100, z: origin.z + z / 100, angle });
    addModel(mesh, shape, (u, up, v) => frame.at(u, v, y / 100 + up));
  }
  addWheels(mesh, wheels, origin);
}
