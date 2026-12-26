import { ROOM_COLORS as COLORS, ROOM_SIZES, RUG_COLORS } from '../constants/rooms';
import type { Furniture } from '../data/roomsSchema';
import { FurnitureKind } from '../enums/FurnitureKind';
import { around, cornersOf } from './buildingParts';
import type { ShapeFrame, Span } from './shapeFrame';

/** One piece of furniture. Its front is towards positive v; its back is mostly at a wall. */
interface Piece {
  /** Metres along the front, and from the front to the back. */
  length: number;
  width: number;
  bottom: number;
  top: number;
  /** Always the same for one piece: a whole number that differs from that of others. */
  number: number;
}

type Draw = (frame: ShapeFrame, piece: Piece) => void;

const legsOf = (
  frame: ShapeFrame,
  { length, width }: Piece,
  heights: Span,
  color: string,
  thick = 0.07,
) => {
  for (const [u, v] of cornersOf([length - thick, width - thick])) {
    frame.box([u - thick / 2, u + thick / 2], [v - thick / 2, v + thick / 2], heights, color);
  }
};

/** A mattress with a blanket, and a pillow at the back. */
function addBedding(frame: ShapeFrame, { length, width }: Piece, base: number) {
  const [u, v] = [length / 2 - 0.05, width / 2 - 0.06];
  frame.box([-u, u], [-v, v], [base, base + 0.16], COLORS.linen);
  frame.box(
    [-u - 0.02, u + 0.02],
    [-v + width * 0.32, v + 0.02],
    [base + 0.05, base + 0.2],
    COLORS.blanket,
  );
  frame.box(
    [-u * 0.7, u * 0.7],
    [-v + 0.05, -v + 0.4],
    [base + 0.16, base + 0.27],
    COLORS.white,
    COLORS.white,
    0.04,
  );
}

const addBed: Draw = (frame, piece) => {
  const { length, width, bottom } = piece;
  const base = bottom + 0.3;
  frame.box(around(length), around(width), [bottom + 0.12, base], COLORS.wood);
  legsOf(frame, piece, [bottom, base], COLORS.woodDark, 0.09);
  frame.box(
    around(length),
    [-width / 2, -width / 2 + 0.07],
    [bottom, Math.max(piece.top, base + 0.45)],
    COLORS.wood,
  );
  addBedding(frame, piece, base);
};

const addBunk: Draw = (frame, piece) => {
  const { length, width, bottom } = piece;
  const top = Math.min(piece.top, ROOM_SIZES.highest);
  const upper = bottom + (top - bottom) * 0.66;
  legsOf(frame, piece, [bottom, top], COLORS.woodDark, 0.09);
  for (const base of [bottom + 0.3, upper]) {
    frame.box(around(length), around(width), [base - 0.1, base], COLORS.wood);
    addBedding(frame, piece, base);
  }
  // A ladder at the foot end.
  for (let rung = bottom + 0.55; rung < upper; rung += 0.28) {
    frame.box(
      around(length * 0.8),
      [width / 2 - 0.04, width / 2],
      [rung, rung + 0.05],
      COLORS.woodDark,
    );
  }
};

const addTable: Draw = (frame, piece) => {
  const { length, width, bottom, top } = piece;
  legsOf(frame, piece, [bottom, top - 0.06], COLORS.woodDark, 0.08);
  frame.box(around(length), around(width), [top - 0.07, top], COLORS.wood, COLORS.woodPale);
};

const addWorkbench: Draw = (frame, piece) => {
  const { length, width, bottom } = piece;
  const top = bottom + Math.min(piece.top - bottom, 0.95);
  legsOf(frame, piece, [bottom, top], COLORS.woodDark, 0.12);
  frame.box(around(length), around(width), [top - 0.12, top], COLORS.wood, COLORS.woodPale);
  frame.box(around(length - 0.1), around(width - 0.1), [bottom + 0.18, bottom + 0.24], COLORS.wood);
  // A vice, and a board with tools at the back.
  frame.box(
    [length * 0.28, length * 0.28 + 0.16],
    [width / 2 - 0.2, width / 2 + 0.08],
    [top, top + 0.16],
    COLORS.metalDark,
  );
  frame.box([-length * 0.35, -length * 0.1], [-0.1, 0.12], [top, top + 0.18], COLORS.blanket);
};

const addChair: Draw = (frame, piece) => {
  const { length, width, bottom } = piece;
  // A chair that lies on its side is flat.
  const height = Math.min(piece.top - bottom, 1);
  const seat = bottom + height * 0.45;
  legsOf(frame, piece, [bottom, seat], COLORS.woodDark, 0.05);
  frame.box(around(length), around(width), [seat, seat + 0.05], COLORS.wood, COLORS.woodPale);
  if (height < 0.6) return;
  frame.box(around(length), [-width / 2, -width / 2 + 0.05], [seat, bottom + height], COLORS.wood);
};

const addStool: Draw = (frame, piece) => {
  const { length, width, bottom, top } = piece;
  legsOf(frame, piece, [bottom, top - 0.05], COLORS.woodDark, 0.05);
  frame.box(around(length), around(width), [top - 0.06, top], COLORS.woodPale);
};

const addSofa: Draw = (frame, { length, width, bottom, top }) => {
  const seat = bottom + (top - bottom) * 0.5;
  frame.box(around(length), around(width), [bottom, seat], COLORS.cushion);
  frame.box(around(length), [-width / 2, -width / 2 + 0.22], [seat, top], COLORS.cushion);
  for (const side of [-1, 1]) {
    const u = side * (length / 2 - 0.09);
    frame.box([u - 0.09, u + 0.09], around(width), [seat, seat + 0.2], COLORS.cushion);
  }
};

/** Open shelves with things on them. */
const addShelf: Draw = (frame, piece) => {
  const { length, width, bottom, number } = piece;
  const top = Math.min(piece.top, ROOM_SIZES.highest);
  const color = number % 3 === 0 ? COLORS.metal : COLORS.wood;
  legsOf(frame, piece, [bottom, top], color, 0.06);
  const boards = Math.max(2, Math.round((top - bottom) / 0.48));
  for (let board = 0; board <= boards; board++) {
    const y = bottom + 0.05 + ((top - bottom - 0.08) * board) / boards;
    frame.box(around(length), around(width), [y, y + 0.04], color);
    if (board === boards || (number + board) % 3 === 2) continue;
    const at = (((number * 7 + board * 5) % 10) / 10 - 0.45) * (length - 0.4);
    frame.box(
      [at - 0.14, at + 0.14],
      [-width * 0.3, width * 0.3],
      [y + 0.04, y + 0.26],
      board % 2 ? COLORS.cardboard : COLORS.barrel,
    );
  }
};

/** Low cupboards with a worktop. */
const addCounter: Draw = (frame, { length, width, bottom, top }) => {
  const work = bottom + Math.min(top - bottom, 0.92);
  frame.box(
    around(length - 0.05),
    [-width / 2, width / 2 - 0.05],
    [bottom, work - 0.05],
    COLORS.woodPale,
  );
  frame.box(around(length), around(width), [work - 0.05, work], COLORS.woodDark, COLORS.white);
  const doors = Math.max(1, Math.round(length / 0.55));
  for (let door = 1; door < doors; door++) {
    const u = (door / doors - 0.5) * (length - 0.05);
    frame.box(
      [u - 0.012, u + 0.012],
      [width / 2 - 0.06, width / 2 - 0.04],
      [bottom + 0.08, work - 0.08],
      COLORS.woodDark,
    );
  }
};

/** Closed, with two doors or some drawers. */
const addCabinet: Draw = (frame, { length, width, bottom, top: highest, number }) => {
  const top = Math.min(highest, ROOM_SIZES.highest);
  const isMetal = top - bottom > 1.5;
  const [color, line] = isMetal ? [COLORS.metal, COLORS.metalDark] : [COLORS.wood, COLORS.woodDark];
  frame.box(around(length), around(width), [bottom, top], color);
  const front: Span = [width / 2 - 0.01, width / 2 + 0.015];
  if (number % 2 || isMetal) {
    frame.box([-0.012, 0.012], front, [bottom + 0.05, top - 0.05], line);
    for (const u of [-0.08, 0.08])
      frame.box(
        [u - 0.02, u + 0.02],
        [front[0], front[1] + 0.03],
        [(bottom + top) / 2, (bottom + top) / 2 + 0.12],
        line,
      );
    return;
  }
  const drawers = Math.max(2, Math.round((top - bottom) / 0.3));
  for (let drawer = 1; drawer <= drawers; drawer++) {
    const y = bottom + ((top - bottom) * drawer) / drawers;
    if (drawer < drawers) frame.box(around(length - 0.04), front, [y - 0.012, y + 0.012], line);
    frame.box([-0.07, 0.07], [front[0], front[1] + 0.03], [y - 0.17, y - 0.13], line);
  }
};

const addStove: Draw = (frame, { length, width, bottom, top }) => {
  const body = bottom + Math.min(top - bottom, 0.85);
  const [u, v] = [length / 2, width / 2];
  frame.box([-u + 0.04, u - 0.04], [-v + 0.04, v - 0.04], [bottom, bottom + 0.14], COLORS.iron);
  frame.box([-u, u], [-v, v], [bottom + 0.14, body], COLORS.iron, COLORS.metalDark);
  frame.box([-u * 0.55, u * 0.55], [v - 0.01, v + 0.02], [bottom + 0.3, body - 0.18], COLORS.ember);
  if (top - body < 0.4) return;
  frame.box(
    [-0.08, 0.08],
    [-v * 0.5 - 0.08, -v * 0.5 + 0.08],
    [body, ROOM_SIZES.highest],
    COLORS.metalDark,
  );
};

const addFridge: Draw = (frame, { length, width, bottom, top: highest }) => {
  const top = Math.min(highest, 1.9);
  frame.box(around(length), around(width), [bottom, top], COLORS.white);
  const front: Span = [width / 2 - 0.01, width / 2 + 0.015];
  frame.box(
    around(length),
    front,
    [bottom + (top - bottom) * 0.66, bottom + (top - bottom) * 0.68],
    COLORS.metalDark,
  );
  frame.box(
    [length / 2 - 0.12, length / 2 - 0.07],
    [front[0], front[1] + 0.04],
    [bottom + 0.6, bottom + 1],
    COLORS.metalDark,
  );
};

const addMachine: Draw = (frame, { length, width, bottom, top: highest }) => {
  const top = Math.min(highest, ROOM_SIZES.highest);
  frame.box(around(length), around(width), [bottom, top], COLORS.metalDark, COLORS.metal);
  const height = top - bottom;
  const front: Span = [width / 2 - 0.01, width / 2 + 0.02];
  frame.box(
    around(length * 0.7),
    front,
    [bottom + height * 0.55, bottom + height * 0.88],
    COLORS.screen,
  );
  for (const part of [-0.25, 0, 0.25]) {
    const u = part * length;
    frame.box(
      [u - 0.025, u + 0.025],
      front,
      [bottom + height * 0.4, bottom + height * 0.4 + 0.05],
      part ? COLORS.lamp : COLORS.ember,
    );
  }
};

const addToilet: Draw = (frame, { length, width, bottom }) => {
  const [u, v] = [Math.min(length, 0.5) / 2, width / 2];
  frame.box([-u, u], [-v, -v + 0.2], [bottom, bottom + 0.8], COLORS.white);
  frame.box([-u * 0.6, u * 0.6], [-v + 0.2, v - 0.08], [bottom, bottom + 0.36], COLORS.white);
  frame.box(
    [-u * 0.85, u * 0.85],
    [-v + 0.2, v],
    [bottom + 0.36, bottom + 0.42],
    COLORS.white,
    COLORS.linen,
  );
};

const addSink: Draw = (frame, { length, width, bottom }) => {
  const rim = bottom + 0.85;
  const [u, v] = [length / 2, width / 2];
  frame.box([-0.1, 0.1], [-v, -v + 0.2], [bottom, rim - 0.15], COLORS.white);
  frame.box([-u, u], [-v, v], [rim - 0.16, rim], COLORS.white);
  frame.box([-u * 0.7, u * 0.7], [-v * 0.4, v * 0.75], [rim, rim + 0.005], COLORS.metal);
  frame.box([-0.03, 0.03], [-v + 0.04, -v + 0.18], [rim, rim + 0.16], COLORS.metalDark);
};

/** Eight sides, with a rim. */
const addBarrel: Draw = (frame, { length, width, bottom, top: highest, number }) => {
  const top = Math.min(highest, bottom + 1.1);
  const radius = Math.min(length, width) / 2;
  const color = number % 2 ? COLORS.barrel : COLORS.metal;
  const sides = 8;
  const at = (side: number, distance: number, y: number) => {
    const angle = (side / sides) * 2 * Math.PI;
    return frame.at(Math.cos(angle) * distance, Math.sin(angle) * distance, y);
  };
  for (let side = 0; side < sides; side++) {
    frame.mesh.quad(
      at(side, radius, bottom),
      at(side, radius, top),
      at(side + 1, radius, top),
      at(side + 1, radius, bottom),
      color,
    );
    frame.mesh.triangle(
      at(side, radius, top),
      at(0, 0, top),
      at(side + 1, radius, top),
      COLORS.metalDark,
    );
  }
};

const addCrate: Draw = (frame, { length, width, bottom, top, number }) => {
  const color = number % 2 ? COLORS.cardboard : COLORS.wood;
  frame.box(around(length), around(width), [bottom, top], color, COLORS.woodPale);
  frame.box(
    [-length / 2 - 0.01, length / 2 + 0.01],
    around(Math.min(0.08, width / 4)),
    [bottom, top + 0.01],
    COLORS.woodDark,
  );
};

const addPlant: Draw = (frame, { length, width, bottom, top }) => {
  const pot = Math.min(length, width) * 0.28;
  const leaves = Math.min(length, width) * 0.5;
  const rim = bottom + (top - bottom) * 0.35;
  frame.box([-pot, pot], [-pot, pot], [bottom, rim], COLORS.pot);
  frame.box(
    [-leaves, leaves],
    [-leaves, leaves],
    [rim, top],
    COLORS.leaves,
    COLORS.leaves,
    leaves * 0.6,
  );
};

const addMattress: Draw = (frame, { length, width, bottom, top }) => {
  frame.box(
    around(length),
    around(width),
    [bottom, Math.max(top - 0.05, bottom + 0.12)],
    COLORS.linen,
    COLORS.linen,
    0.03,
  );
};

const addRug: Draw = (frame, { length, width, bottom, number }) => {
  const y = Math.max(bottom, 0);
  const color = RUG_COLORS[number % RUG_COLORS.length] ?? COLORS.blanket;
  frame.box(around(length), around(width), [y, y + 0.012], color, COLORS.linen);
  frame.box(around(length - 0.12), around(width - 0.12), [y + 0.012, y + 0.02], color);
};

const pieces: Record<FurnitureKind, Draw> = {
  [FurnitureKind.Bunk]: addBunk,
  [FurnitureKind.Bed]: addBed,
  [FurnitureKind.Mattress]: addMattress,
  [FurnitureKind.Workbench]: addWorkbench,
  [FurnitureKind.Stool]: addStool,
  [FurnitureKind.Chair]: addChair,
  [FurnitureKind.Bench]: addTable,
  [FurnitureKind.Toilet]: addToilet,
  [FurnitureKind.Sink]: addSink,
  [FurnitureKind.Stove]: addStove,
  [FurnitureKind.Fridge]: addFridge,
  [FurnitureKind.Machine]: addMachine,
  [FurnitureKind.Shelf]: addShelf,
  [FurnitureKind.Counter]: addCounter,
  [FurnitureKind.Cabinet]: addCabinet,
  [FurnitureKind.Table]: addTable,
  [FurnitureKind.Sofa]: addSofa,
  [FurnitureKind.Barrel]: addBarrel,
  [FurnitureKind.Crate]: addCrate,
  [FurnitureKind.Plant]: addPlant,
  [FurnitureKind.Rug]: addRug,
};

/** Draws a piece around the middle of `frame`, which is turned as the piece is. */
export function addFurniture(frame: ShapeFrame, furniture: Furniture, metresPerPixel: number) {
  const [x, y, length, width] = furniture.box;
  pieces[furniture.kind](frame, {
    length: length * metresPerPixel,
    width: width * metresPerPixel,
    bottom: furniture.bottom,
    top: furniture.top,
    number: Math.round(x * 3 + y * 7),
  });
}
