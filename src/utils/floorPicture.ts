import { CAVE_PICTURE, FLOOR_PICTURE, ROOM_COLORS, ROOM_SIZES } from '../constants/rooms';
import type { Cave, Room } from '../data/roomsSchema';
import type { Size } from '../types/geometry';

/** The boards of a floor, on a picture as large as its plan. It is see-through where there is no floor. */
export function floorPicture(
  { boards }: Room,
  plan: Size,
  pixelsPerMetre: number,
): HTMLCanvasElement {
  const { pixelsPerMetre: wanted, most } = FLOOR_PICTURE;
  const scale = Math.min(wanted / pixelsPerMetre, most / Math.max(plan.width, plan.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(plan.width * scale);
  canvas.height = Math.round(plan.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  context.scale(scale, scale);
  context.beginPath();
  // A little larger, or there would be seams between them.
  for (const [x0, y0, x1, y1] of boards) context.rect(x0 - 0.5, y0 - 0.5, x1 - x0 + 1, y1 - y0 + 1);
  context.clip();

  const board = ROOM_SIZES.board * pixelsPerMetre;
  const length = board * 9;
  for (let row = 0; row * board < plan.height; row++) {
    context.fillStyle = row % 2 ? ROOM_COLORS.board : ROOM_COLORS.boardOther;
    context.fillRect(0, row * board, plan.width, board);
    context.fillStyle = ROOM_COLORS.boardGap;
    context.fillRect(0, row * board, plan.width, board * 0.06);
    // Where one board ends and the next begins.
    for (let end = ((row * 4) % 9) * board; end < plan.width; end += length) {
      context.fillRect(end, row * board, board * 0.06, board);
    }
  }
  return canvas;
}

function square(pixels: number) {
  const canvas = document.createElement('canvas');
  canvas.width = pixels;
  canvas.height = pixels;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  return { canvas, context };
}

/** Nothing: for what has a floor of its own. */
export const emptyPicture = () => square(1).canvas;

/**
 * Stone with darker and paler spots, always the same. It ends under the rock around the cave: the grid of heights of a large
 * cave has wide steps, and its ground would be seen again behind the rock.
 */
export function cavePicture({ rims }: Cave, plan: Size, pixelsPerMetre: number): HTMLCanvasElement {
  const { pixels, spots, largest, underRock } = CAVE_PICTURE;
  const { canvas, context } = square(pixels);
  context.fillStyle = ROOM_COLORS.ground;
  context.fillRect(0, 0, pixels, pixels);
  const chance = (number: number) => Math.abs(Math.sin(number * 12.9898) * 43758.5453) % 1;
  for (let spot = 0; spot < spots; spot++) {
    context.fillStyle = spot % 2 ? ROOM_COLORS.groundDark : ROOM_COLORS.groundPale;
    context.beginPath();
    const size = 3 + chance(spot + 0.3) ** 3 * largest;
    context.ellipse(
      chance(spot) * pixels,
      chance(spot + 0.6) * pixels,
      size,
      size * (0.4 + 0.6 * chance(spot + 0.9)),
      chance(spot + 0.1) * Math.PI,
      0,
      2 * Math.PI,
    );
    context.fill();
  }

  context.globalCompositeOperation = 'destination-in';
  const ground = square(pixels);
  ground.context.scale(pixels / plan.width, pixels / plan.height);
  ground.context.lineWidth = 2 * underRock * pixelsPerMetre;
  ground.context.lineJoin = 'round';
  ground.context.beginPath();
  for (const rim of rims) {
    const [start, ...others] = rim;
    if (!start) continue;
    ground.context.moveTo(...start);
    for (const point of others) ground.context.lineTo(...point);
    ground.context.closePath();
  }
  ground.context.fill();
  ground.context.stroke();
  context.drawImage(ground.canvas, 0, 0);
  return canvas;
}
