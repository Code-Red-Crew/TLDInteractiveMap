import { FLOOR_PICTURE, ROOM_COLORS, ROOM_SIZES } from '../constants/rooms';
import type { Room } from '../data/roomsSchema';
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
