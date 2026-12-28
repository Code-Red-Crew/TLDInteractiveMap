import {
  BADGE_BORDER_WIDTH,
  BADGE_CORNER_RADIUS,
  BADGE_ICON_LINE_WIDTH,
  BADGE_ICON_SCALE,
  BADGE_MARGIN,
  BADGE_SHADOW,
  CROSS,
  CROSS_LINE_WIDTH,
  DIE_DOTS,
  DIE_DOTS_LINE_WIDTH,
  ICON_GRID,
  OWN_OUTLINE,
  PENCIL_CIRCLE,
  QUESTION_MARK,
  QUESTION_MARK_LINE_WIDTH,
  SPAWN_TAG,
} from '../../constants/markerCanvas';
import { FADED_OPACITY, FOUND_OPACITY } from '../../constants/markers';
import { CLIMB_ARROW_ICON } from '../../constants/typeIcons';
import { COUNT_TAG, SPREAD_LINE } from '../../constants/markerGroups';
import type { DrawnMarker, MarkerLook } from '../../types/drawnMarker';
import type { Point } from '../../types/geometry';
import type { Badge } from '../../utils/markerPicking';
import { turnTowards } from '../../utils/rotation';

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

interface Placement extends Badge {
  /** For the bottom of a climb: where its top is, from the middle of the badge. */
  climbTop?: Point;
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
    { look, isFound, isFaded }: DrawnMarker,
    { center, size, climbTop }: Placement,
    rotation: number,
  ) {
    const side = size * (1 + 2 * BADGE_MARGIN);
    context.save();
    context.translate(center.x, center.y);
    if (isFaded) context.globalAlpha *= FADED_OPACITY;
    else if (isFound) context.globalAlpha *= FOUND_OPACITY;
    context.rotate((-rotation * Math.PI) / 180);
    context.drawImage(this.badge(look), -side / 2, -side / 2, side, side);
    if (climbTop) {
      // The badge is upright, but its arrow turns with the map to keep pointing at the top.
      context.rotate(((rotation + turnTowards(climbTop)) * Math.PI) / 180);
      strokeOnGrid(context, CLIMB_ARROW_ICON, {
        grid: ICON_GRID,
        size: size * BADGE_ICON_SCALE,
        lineWidth: BADGE_ICON_LINE_WIDTH,
        color: this.colors.card,
      });
    }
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

  /** The badge of a look, drawn the first time it is asked for. */
  badge(look: MarkerLook): HTMLCanvasElement {
    const key = Object.values(look).join('|');
    const existing = this.badges.get(key);
    if (existing) return existing;
    const canvas = this.drawBadge(look);
    this.badges.set(key, canvas);
    return canvas;
  }

  private drawBadge({
    icon,
    color,
    size,
    isOwn,
    mayBeMissing,
    hasRandomLoot,
    isEmpty,
    isSelected,
    count,
  }: MarkerLook) {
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

    // Each has a corner of its own, for markers with both.
    if (mayBeMissing) this.drawTag(context, size, 1, QUESTION_MARK, QUESTION_MARK_LINE_WIDTH);
    if (hasRandomLoot) this.drawTag(context, size, -1, DIE_DOTS, DIE_DOTS_LINE_WIDTH);
    // Its loot is known, so the die is not there.
    if (isEmpty) this.drawTag(context, size, -1, CROSS, CROSS_LINE_WIDTH);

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

  /**
   * A small tag on a top corner of a badge around the origin: on the right (1) or on the left (-1). That of a die is
   * square, so that the two are easy to tell apart.
   */
  private drawTag(
    context: CanvasRenderingContext2D,
    size: number,
    side: 1 | -1,
    path: string,
    lineWidth: number,
  ) {
    const { card, ink } = this.colors;
    const radius = (size * SPAWN_TAG.diameter) / 2;
    const corner = size / 2 + size * SPAWN_TAG.overhang - radius;
    const edge = radius - SPAWN_TAG.borderWidth / 2;
    context.save();
    context.translate(side * corner, -corner);
    context.beginPath();
    if (path === DIE_DOTS) {
      context.roundRect(-edge, -edge, 2 * edge, 2 * edge, BADGE_CORNER_RADIUS);
    } else {
      context.arc(0, 0, edge, 0, 2 * Math.PI);
    }
    context.fillStyle = card;
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = SPAWN_TAG.borderWidth;
    context.stroke();
    strokeOnGrid(context, path, { grid: ICON_GRID, size: radius * 2, lineWidth, color: ink });
    context.restore();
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
