import { GROUP_ZOOM_STEP, UNGROUPED_ZOOM } from '../../constants/markerGroups';
import {
  BADGE_LIFT,
  COVERED_BADGE,
  FAR_BADGE_PART,
  GROUP_ZOOM_SHIFT,
  NAME_PIXELS,
  SCREEN_MARGIN,
} from '../../constants/terrain';
import type { Place } from '../../data/schema';
import type { DrawnMarker } from '../../types/drawnMarker';
import type { Point, Size } from '../../types/geometry';
import type { ClimbEnds, Land, OrbitView, Position3 } from '../../types/space';
import { isInSight, onLand } from '../../utils/land';
import { groupedMarkers } from '../../utils/markerGroups';
import { badgeAt, type Badge } from '../../utils/markerPicking';
import { focalLength, projection } from '../../utils/orbitView';
import { namesWithRoom } from '../../utils/placeNames';
import { spreadMarkers } from '../../utils/spreadMarkers';
import { MarkerPainter } from '../map/markerPainter';

/** A route or the edge of an area, laid over the land. */
export interface LandLine {
  points: readonly Position3[];
  color: string;
  width: number;
  dash: readonly number[];
}

interface PlacedBadge extends Badge {
  drawn: DrawnMarker;
  /** Where it stands on the land, from its middle. */
  home: Point;
  climbTop?: Point;
  away: number;
  /** Land lies in front of it. */
  isCovered: boolean;
}

interface Arrangement {
  markers: readonly DrawnMarker[];
  offsets: ReadonlyMap<DrawnMarker, Point>;
}

/** The zoom level of the flat map at which things have the size that they have in the middle of this view. */
export const flatZoom = ({ distance }: OrbitView, land: Land, screen: Size) =>
  Math.log2((focalLength(screen) * land.metresPerPixel) / distance);

/** Draws markers, names, routes and areas over the picture of a 3D map. Hills hide all but the markers, which get faint. */
export class TerrainOverlay {
  private readonly canvas: HTMLCanvasElement;
  private readonly land: Land;
  private painter = new MarkerPainter(window.devicePixelRatio);
  private pixelRatio = window.devicePixelRatio;
  private readonly fonts: { hand: string; ink: string; paper: string; flare: string };
  private markers: readonly DrawnMarker[] = [];
  private isGrouped = false;
  private readonly arrangements = new Map<number, Arrangement>();
  private places: readonly Place[] = [];
  private highlighted: Place | undefined;
  private lines: readonly LandLine[] = [];
  private badges: PlacedBadge[] = [];
  private hovered: DrawnMarker | undefined;
  private climbs: ReadonlyMap<string, ClimbEnds> = new Map();
  private heights: ReadonlyMap<string, number> = new Map();

  constructor(canvas: HTMLCanvasElement, land: Land) {
    this.canvas = canvas;
    this.land = land;
    const style = getComputedStyle(document.documentElement);
    const read = (name: string) => style.getPropertyValue(name);
    this.fonts = {
      hand: read('--font-hand'),
      ink: read('--card-ink'),
      paper: read('--card'),
      flare: read('--flare'),
    };
  }

  setMarkers(markers: readonly DrawnMarker[], isGrouped: boolean) {
    this.markers = markers;
    this.isGrouped = isGrouped;
    this.arrangements.clear();
  }

  setPlaces(places: readonly Place[], highlighted: Place | undefined) {
    this.highlighted = highlighted;
    this.places = highlighted
      ? [highlighted, ...places.filter(({ name }) => name !== highlighted.name)]
      : places;
  }

  /** The ends of rope climbs, by the ids of their markers. */
  setClimbs(climbs: ReadonlyMap<string, ClimbEnds>) {
    this.climbs = climbs;
  }

  /** Of markers that are not on the land, by their ids. In metres. */
  setHeights(heights: ReadonlyMap<string, number>) {
    this.heights = heights;
  }

  /** Where a badge points to. A group is as high as its members are in the middle. */
  private spotOf({ marker, members, spot, climbTop }: DrawnMarker): Position3 {
    if (members) {
      const sum = members.reduce((height, member) => height + this.spotOf(member).y, 0);
      return { ...onLand(this.land, spot), y: sum / members.length };
    }
    const climb = this.climbs.get(marker.id);
    if (climb) return climbTop ? climb.bottom : climb.top;
    const onItsLand = onLand(this.land, spot);
    return { ...onItsLand, y: this.heights.get(marker.id) ?? onItsLand.y };
  }

  setLines(lines: readonly LandLine[]) {
    this.lines = lines;
  }

  /** The badge at a point of the screen comes to the top. Returns whether that is another one than before. */
  setHovered(point: Point | undefined): boolean {
    const before = this.hovered;
    this.hovered = point && this.markerAt(point);
    return this.hovered !== before;
  }

  hoveredName(): string | undefined {
    return this.hovered?.name;
  }

  markerAt(point: Point): DrawnMarker | undefined {
    return badgeAt(this.badges, point, 0)?.drawn;
  }

  draw(view: OrbitView, screen: Size) {
    const context = this.prepare(screen);
    if (!context) return;
    const { eye, place } = projection(view, screen);
    this.drawLines(context, eye, place);
    this.drawPlaces(context, view, screen);

    this.badges = this.placedBadges(view, screen, eye, place);
    const paint = ({ drawn, ...badge }: PlacedBadge) =>
      this.painter.paint(context, drawn, badge, 0);
    // Those in sight are drawn over the covered ones.
    context.save();
    context.globalAlpha = COVERED_BADGE.opacity;
    const covered = this.badges.filter(({ isCovered }) => isCovered);
    for (const { center, home } of covered) this.painter.paintLine(context, center, home);
    covered.forEach(paint);
    context.restore();
    const inSight = this.badges.filter(({ isCovered }) => !isCovered);
    for (const { center, home } of inSight) this.painter.paintLine(context, center, home);
    inSight.forEach(paint);
    const hovered = this.badges.find(({ drawn }) => drawn === this.hovered);
    if (hovered) paint(hovered);
  }

  private prepare({ width, height }: Size) {
    if (this.pixelRatio !== window.devicePixelRatio) {
      this.pixelRatio = window.devicePixelRatio;
      this.painter = new MarkerPainter(this.pixelRatio);
    }
    const [across, down] = [width, height].map((side) => Math.round(side * this.pixelRatio));
    if (across !== undefined && down !== undefined) {
      // Setting the size is slow, even to what it is.
      if (this.canvas.width !== across) this.canvas.width = across;
      if (this.canvas.height !== down) this.canvas.height = down;
    }
    const context = this.canvas.getContext('2d');
    context?.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    context?.clearRect(0, 0, width, height);
    return context;
  }

  /** The same groups as on the flat map when things there have this size. */
  private arrangementAt(zoom: number): Arrangement {
    const step = Math.floor(zoom / GROUP_ZOOM_STEP) * GROUP_ZOOM_STEP;
    let arrangement = this.arrangements.get(step);
    if (!arrangement) {
      const isSpread = this.isGrouped && step >= UNGROUPED_ZOOM;
      arrangement = {
        markers: this.isGrouped ? groupedMarkers(this.markers, step) : this.markers,
        offsets: isSpread ? spreadMarkers(this.markers, step) : new Map(),
      };
      this.arrangements.set(step, arrangement);
    }
    return arrangement;
  }

  /** Those in sight, the nearest last, so that it lies on top. */
  private placedBadges(
    view: OrbitView,
    screen: Size,
    eye: Position3,
    place: ReturnType<typeof projection>['place'],
  ): PlacedBadge[] {
    const { markers, offsets } = this.arrangementAt(
      flatZoom(view, this.land, screen) + GROUP_ZOOM_SHIFT,
    );
    return markers
      .flatMap((drawn): PlacedBadge[] => {
        const spot = this.spotOf(drawn);
        const at = place(spot);
        if (!at) return [];
        const isOnScreen =
          at.x > -SCREEN_MARGIN &&
          at.y > -SCREEN_MARGIN &&
          at.x < screen.width + SCREEN_MARGIN &&
          at.y < screen.height + 2 * SCREEN_MARGIN;
        if (!isOnScreen) return [];
        const { isSelected } = drawn.look;
        const isCovered = !isSelected && !isInSight(this.land, eye, spot);
        const part =
          Math.min(1, Math.max(FAR_BADGE_PART, (1.25 * view.distance) / at.away)) *
          (isCovered ? COVERED_BADGE.part : 1);
        const size = drawn.look.size * (isSelected ? 1 : part);
        const offset = offsets.get(drawn) ?? { x: 0, y: 0 };
        const center = { x: at.x + offset.x, y: at.y + offset.y - size * BADGE_LIFT };
        const top =
          drawn.climbTop &&
          place(this.climbs.get(drawn.marker.id)?.top ?? onLand(this.land, drawn.climbTop));
        return [
          {
            drawn,
            center,
            size,
            home: { x: at.x - center.x, y: at.y - center.y },
            ...(top && { climbTop: { x: top.x - at.x, y: top.y - at.y } }),
            away: at.away,
            isCovered,
          },
        ];
      })
      .sort(
        (a, b) =>
          Number(b.isCovered) - Number(a.isCovered) ||
          Number(a.drawn.look.isSelected) - Number(b.drawn.look.isSelected) ||
          Number(b.drawn.isFaded) - Number(a.drawn.isFaded) ||
          b.away - a.away,
      );
  }

  private drawLines(
    context: CanvasRenderingContext2D,
    eye: Position3,
    place: ReturnType<typeof projection>['place'],
  ) {
    context.save();
    context.lineCap = 'butt';
    context.lineJoin = 'round';
    for (const { points, color, width, dash } of this.lines) {
      context.strokeStyle = color;
      context.lineWidth = width;
      context.setLineDash([...dash]);
      context.beginPath();
      let isDrawing = false;
      for (const point of points) {
        const at = isInSight(this.land, eye, point) ? place(point) : undefined;
        if (at && isDrawing) context.lineTo(at.x, at.y);
        else if (at) context.moveTo(at.x, at.y);
        isDrawing = at !== undefined;
      }
      context.stroke();
    }
    context.restore();
  }

  private drawPlaces(context: CanvasRenderingContext2D, view: OrbitView, screen: Size) {
    const { eye, place } = projection(view, screen);
    const { far, near, nearDistance } = NAME_PIXELS;
    const size = Math.max(far, Math.min(near, (near * nearDistance) / view.distance));
    const onScreen = this.places.flatMap((one) => {
      const spot = onLand(this.land, one);
      const at = place(spot);
      if (!at || at.x < 0 || at.y < 0 || at.x > screen.width || at.y > screen.height) return [];
      if (one !== this.highlighted && !isInSight(this.land, eye, spot)) return [];
      return [{ name: one.name, x: at.x, y: at.y, isHighlighted: one === this.highlighted }];
    });
    context.save();
    context.font = `500 ${size}px ${this.fonts.hand}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.lineJoin = 'round';
    context.lineWidth = 4;
    context.strokeStyle = this.fonts.paper;
    for (const one of namesWithRoom(onScreen, size)) {
      context.fillStyle = one.isHighlighted ? this.fonts.flare : this.fonts.ink;
      context.globalAlpha = 0.8;
      context.strokeText(one.name, one.x, one.y);
      context.globalAlpha = 1;
      context.fillText(one.name, one.x, one.y);
    }
    context.restore();
  }
}
