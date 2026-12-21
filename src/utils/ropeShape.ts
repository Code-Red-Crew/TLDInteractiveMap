import { ROPE_SAG, ROPE_TWIST } from '../constants/ropes';
import type { Point } from '../types/geometry';

interface RopeShape {
  /** SVG path of the rope. */
  curve: string;
  /** SVG path of the slanted lines between its strands. */
  twist: string;
  middle: Point;
}

const rounded = ({ x, y }: Point) => `${x.toFixed(2)} ${y.toFixed(2)}`;

/** The shape of a rope from the origin to `end`, hanging a little to the lower side. */
export function ropeShape(end: Point): RopeShape {
  const side = end.x < 0 ? -1 : 1;
  const sag = { x: -end.y * side * ROPE_SAG, y: end.x * side * ROPE_SAG };
  // A curve goes only half as far as the point that pulls it.
  const pull = { x: end.x / 2 + 2 * sag.x, y: end.y / 2 + 2 * sag.y };
  const at = (part: number): Point => ({
    x: 2 * part * (1 - part) * pull.x + part * part * end.x,
    y: 2 * part * (1 - part) * pull.y + part * part * end.y,
  });

  const strands = Math.max(Math.round(Math.hypot(end.x, end.y) / ROPE_TWIST.spacing), 1);
  const twist = Array.from({ length: strands }, (_, strand) => {
    const part = (strand + 0.5) / strands;
    const { x, y } = at(part);
    const next = at(part + 0.01);
    const angle = Math.atan2(next.y - y, next.x - x) + ROPE_TWIST.slant;
    const across = { x: Math.cos(angle) * ROPE_TWIST.reach, y: Math.sin(angle) * ROPE_TWIST.reach };
    return `M${rounded({ x: x - across.x, y: y - across.y })}L${rounded({ x: x + across.x, y: y + across.y })}`;
  }).join('');

  return { curve: `M0 0Q${rounded(pull)} ${rounded(end)}`, twist, middle: at(0.5) };
}
