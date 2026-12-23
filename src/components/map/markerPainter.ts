import {
  BADGE_BORDER_WIDTH,
  BADGE_CORNER_RADIUS,
  BADGE_ICON_LINE_WIDTH,
  BADGE_ICON_SCALE,
  BADGE_MARGIN,
  BADGE_SHADOW,
  ICON_GRID,
  OWN_OUTLINE,
  PENCIL_CIRCLE,
  QUESTION_MARK,
  QUESTION_MARK_LINE_WIDTH,
  RANDOM_TAG,
} from '../../constants/markerCanvas';
import { FADED_OPACITY, FOUND_OPACITY } from '../../constants/markers';
import { ANCHOR_RING, ROPE_IN_PLACE, ROPE_MISSING, ROPE_TWIST } from '../../constants/ropes';
import { COUNT_TAG, SPREAD_LINE } from '../../constants/markerGroups';
import type { DrawnMarker, MarkerLook } from '../../types/drawnMarker';
import type { Point } from '../../types/geometry';
import type { Badge } from '../../utils/markerPicking';
import { ropeShape } from '../../utils/ropeShape';

function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw on a canvas');
  return context;
}

/** Strokes an SVG path from a square grid, in a square of `size` around the current origin. */
function strokeOnGrid(
  context: CanvasRenderingContext2D,
  path: string,
  {
    grid,
    size,
    lineWidth,
    color,
  }: { grid: number; size: number; lineWidth: number; color: string },
) {
  context.save();
  context.scale(size / grid, size / grid);
  context.translate(-grid / 2, -grid / 2);
  context.lineWidth = lineWidth;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.strokeStyle = color;
  context.stroke(new Path2D(path));
  context.restore();
}

interface Rope {
  /** Its other end, from the middle of the badge. */
  end: Point;
  /** Its thickness as a part of the full one. */
  scale: number;
}

interface Placement extends Badge {
  rope?: Rope;
}

/** Draws markers on a canvas. Each look is drawn once and then copied, which is what makes it fast. */
export class MarkerPainter {
  private readonly badges = new Map<string, HTMLCanvasElement>();
  private readonly colors: { card: string; ink: string; flare: string };
  private readonly font: string;
  private readonly pixelRatio: number;

  constructor(pixelRatio: number) {
    this.pixelRatio = pixelRatio;
    const style = getComputedStyle(document.documentElement);
    this.font = style.getPropertyValue('--font-body');
    this.colors = {
      card: style.getPropertyValue('--card'),
      ink: style.getPropertyValue('--card-ink'),
      flare: style.getPropertyValue('--flare'),
    };
  }

  /** Draws a marker, upright on a map that is turned by `rotation` degrees. */
  paint(
    context: CanvasRenderingContext2D,
    { look, isFound, isFaded, rope: kind }: DrawnMarker,
    { center, size, rope }: Placement,
    rotation: number,
  ) {
    const side = size * (1 + 2 * BADGE_MARGIN);
    context.save();
    context.translate(center.x, center.y);
    if (isFaded) context.globalAlpha = FADED_OPACITY;
    else if (isFound) context.globalAlpha = FOUND_OPACITY;
    if (rope && kind) this.paintRope(context, rope, kind.isMissing);
    context.rotate((-rotation * Math.PI) / 180);
    context.drawImage(this.badge(look), -side / 2, -side / 2, side, side);
    context.restore();
  }

  /** From a badge that was moved to its real spot, `home` from there. */
  paintLine(context: CanvasRenderingContext2D, center: Point, home: Point) {
    if (Math.hypot(home.x, home.y) < SPREAD_LINE.shortest) return;
    const end = { x: center.x + home.x, y: center.y + home.y };
    context.strokeStyle = this.colors.ink;
    context.fillStyle = this.colors.ink;
    context.lineWidth = SPREAD_LINE.width;
    context.beginPath();
    context.moveTo(center.x, center.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.beginPath();
    context.arc(end.x, end.y, SPREAD_LINE.dot, 0, 2 * Math.PI);
    context.fill();
  }

  /** From the badge at the origin to the badge at `end`, which is drawn over it. */
  private paintRope(context: CanvasRenderingContext2D, { end, scale }: Rope, isMissing: boolean) {
    const { curve, twist, middle } = ropeShape({ x: end.x / scale, y: end.y / scale });
    const rope = new Path2D(curve);
    context.save();
    context.scale(scale, scale);
    context.lineCap = 'round';
    for (const { color, width, dash = [] } of isMissing ? ROPE_MISSING : ROPE_IN_PLACE) {
      context.setLineDash(dash);
      context.strokeStyle = color;
      context.lineWidth = width;
      context.stroke(rope);
    }
    context.setLineDash([]);
    if (isMissing) {
      context.beginPath();
      context.arc(middle.x, middle.y, ANCHOR_RING.radius, 0, 2 * Math.PI);
      context.fillStyle = ANCHOR_RING.fill;
      context.fill();
      context.strokeStyle = ANCHOR_RING.color;
      context.lineWidth = ANCHOR_RING.width;
      context.stroke();
    } else {
      context.strokeStyle = ROPE_TWIST.color;
      context.lineWidth = ROPE_TWIST.width;
      context.stroke(new Path2D(twist));
    }
    context.restore();
  }

  private badge(look: MarkerLook): HTMLCanvasElement {
    const key = Object.values(look).join('|');
    const existing = this.badges.get(key);
    if (existing) return existing;
    const canvas = this.drawBadge(look);
    this.badges.set(key, canvas);
    return canvas;
  }

  private drawBadge({ icon, color, size, isOwn, isRandom, isSelected, count }: MarkerLook) {
    const { card, ink, flare } = this.colors;
    const canvas = document.createElement('canvas');
    const side = Math.ceil(size * (1 + 2 * BADGE_MARGIN) * this.pixelRatio);
    canvas.width = side;
    canvas.height = side;
    const context = context2d(canvas);
    context.translate(side / 2, side / 2);
    context.scale(this.pixelRatio, this.pixelRatio);

    const half = size / 2;
    const square = (inset: number) => {
      context.beginPath();
      context.roundRect(
        inset - half,
        inset - half,
        size - 2 * inset,
        size - 2 * inset,
        Math.max(BADGE_CORNER_RADIUS - inset, 0),
      );
    };

    context.save();
    context.translate(BADGE_SHADOW.offset, BADGE_SHADOW.offset);
    context.fillStyle = BADGE_SHADOW.color;
    square(0);
    context.fill();
    context.restore();

    context.fillStyle = ink;
    square(0);
    context.fill();
    context.fillStyle = color;
    square(BADGE_BORDER_WIDTH);
    context.fill();
    strokeOnGrid(context, icon, {
      grid: ICON_GRID,
      size: size * BADGE_ICON_SCALE,
      lineWidth: BADGE_ICON_LINE_WIDTH,
      color: card,
    });

    if (isOwn) {
      context.save();
      context.setLineDash(OWN_OUTLINE.dash);
      context.strokeStyle = ink;
      context.lineWidth = OWN_OUTLINE.width;
      square(-OWN_OUTLINE.gap - OWN_OUTLINE.width / 2);
      context.stroke();
      context.restore();
    }

    if (isRandom) {
      const radius = (size * RANDOM_TAG.diameter) / 2;
      const corner = half + size * RANDOM_TAG.overhang - radius;
      context.save();
      context.translate(corner, -corner);
      context.beginPath();
      context.arc(0, 0, radius - RANDOM_TAG.borderWidth / 2, 0, 2 * Math.PI);
      context.fillStyle = card;
      context.fill();
      context.strokeStyle = ink;
      context.lineWidth = RANDOM_TAG.borderWidth;
      context.stroke();
      strokeOnGrid(context, QUESTION_MARK, {
        grid: ICON_GRID,
        size: radius * 2,
        lineWidth: QUESTION_MARK_LINE_WIDTH,
        color: ink,
      });
      context.restore();
    }

    if (count) this.drawCount(context, String(count), size);

    if (isSelected) {
      strokeOnGrid(context, PENCIL_CIRCLE.path, {
        grid: PENCIL_CIRCLE.grid,
        size: size * PENCIL_CIRCLE.scale,
        lineWidth: PENCIL_CIRCLE.lineWidth,
        color: flare,
      });
    }
    return canvas;
  }

  /** The number of markers in a group, on the bottom right corner of a badge around the origin. */
  private drawCount(context: CanvasRenderingContext2D, count: string, size: number) {
    const { card, ink } = this.colors;
    const height = size * COUNT_TAG.height;
    context.save();
    context.font = `600 ${size * COUNT_TAG.text}px ${this.font}`;
    const width = Math.max(context.measureText(count).width + 2 * size * COUNT_TAG.padding, height);
    const right = size / 2 + size * COUNT_TAG.overhang;
    context.translate(right - width / 2, right - height / 2);
    context.beginPath();
    context.roundRect(-width / 2, -height / 2, width, height, BADGE_CORNER_RADIUS);
    context.fillStyle = card;
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = COUNT_TAG.borderWidth;
    context.stroke();
    context.fillStyle = ink;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(count, 0, size * 0.02);
    context.restore();
  }
}
