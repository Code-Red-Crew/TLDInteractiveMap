import {
  Bounds,
  DomUtil,
  Layer,
  Point,
  type LatLngTuple,
  type LeafletEventHandlerFn,
  type Map as LeafletMap,
  type ZoomAnimEvent,
} from 'leaflet';
import { ZOOM_ANIMATION } from '../../constants/map';
import {
  ARROW_DIRECTIONS,
  CANVAS_MARGIN,
  KEYBOARD_PAN_PADDING,
} from '../../constants/markerCanvas';
import {
  GROUP_AHEAD_DELAY,
  GROUP_STEPS_AHEAD,
  GROUP_ZOOM_STEP,
  UNGROUPED_ZOOM,
} from '../../constants/markerGroups';
import type { Marker } from '../../data/schema';
import type { DrawnMarker } from '../../types/drawnMarker';
import type { Point as Position, Size } from '../../types/geometry';
import { climbOffset, climbSize } from '../../utils/climbOffset';
import { toLatLng } from '../../utils/coordinates';
import { groupedMarkers, zoomToSplit } from '../../utils/markerGroups';
import { badgeAt, badgeTowards, nearestBadge, type Badge } from '../../utils/markerPicking';
import { rotatePoint } from '../../utils/rotation';
import { spreadMarkers } from '../../utils/spreadMarkers';
import { MarkerPainter } from './markerPainter';

/** What to draw at a zoom level, so that badges do not hide each other. */
interface Arrangement {
  markers: readonly DrawnMarker[];
  /** How far some are moved, in screen pixels. */
  offsets: ReadonlyMap<DrawnMarker, Position>;
}

/** What Leaflet measures positions from: they change when the map zooms, not when it moves. */
interface View {
  zoom: number;
  origin: Point;
}

/** A marker placed for the current view, in the pixels of the map's panes. */
interface PlacedMarker extends Badge {
  drawn: DrawnMarker;
  /** For the bottom of a climb: where its top is, from `center`. */
  climbTop?: Position;
  /** Its real spot, from `center`, when it was moved to make room. */
  home?: Position;
}

interface MarkerLayerTexts {
  /** Name of the keyboard button before it is on a marker. */
  keyboardHint: string;
  /** Describes the canvas. */
  count: (markers: number) => string;
}

/**
 * All markers on one canvas. A page element for each marker makes a map with over a thousand slow to zoom
 * and drag, whatever the elements look like.
 *
 * A canvas has no parts to click or focus, so this also finds the marker under the pointer and has one button
 * that the keyboard moves from marker to marker.
 */
export class MarkerLayer extends Layer {
  private readonly image: Size;
  private readonly texts: MarkerLayerTexts;
  private readonly canvas = document.createElement('canvas');
  private readonly keyboardButton = document.createElement('button');
  private painter = new MarkerPainter(window.devicePixelRatio);
  private pixelRatio = window.devicePixelRatio;
  private markers: readonly DrawnMarker[] = [];
  private isGrouped = false;
  /** By zoom level, as zooming goes back and forth. */
  private readonly arrangements = new Map<number, Arrangement>();
  private placed: PlacedMarker[] = [];
  private view: View | undefined;
  /** The part of the map that is drawn, in pane pixels. */
  private area: Bounds | undefined;
  private hovered: PlacedMarker | undefined;
  private focused: DrawnMarker | undefined;
  /** The turn on the screen now, which runs behind `targetRotation` while the map turns. */
  private rotation = 0;
  private targetRotation = 0;
  private turnFrame = 0;
  private aheadTimer: ReturnType<typeof setTimeout> | undefined;
  private onSelect: (marker: Marker) => void = () => undefined;

  constructor(image: Size, texts: MarkerLayerTexts) {
    super();
    this.image = image;
    this.texts = texts;
    this.canvas.className = 'marker-canvas';
    this.canvas.setAttribute('role', 'img');
    this.keyboardButton.className = 'marker-focus';
    this.keyboardButton.type = 'button';
    this.keyboardButton.setAttribute('aria-label', texts.keyboardHint);
  }

  setMarkers(markers: readonly DrawnMarker[], isGrouped: boolean) {
    this.markers = markers;
    this.isGrouped = isGrouped;
    this.arrangements.clear();
    // A climb has two badges but is one marker.
    const count = markers.filter(({ climbTop }) => !climbTop).length;
    this.canvas.setAttribute('aria-label', this.texts.count(count));
    this.redraw();
    this.arrangeAhead();
    // The keyboard can be here before the markers are.
    if (document.activeElement === this.keyboardButton) this.handleFocus();
  }

  setSelectHandler(onSelect: (marker: Marker) => void) {
    this.onSelect = onSelect;
  }

  /** Follows the CSS that turns the map, so the badges stay upright all the way. */
  setRotation(rotation: number) {
    this.targetRotation = rotation;
    cancelAnimationFrame(this.turnFrame);
    if (this.rotation !== rotation) this.turnFrame = requestAnimationFrame(this.followTurn);
  }

  override onAdd(map: LeafletMap): this {
    this.markerPane()?.append(this.canvas, this.keyboardButton);
    this.rotation = this.targetRotation;
    const frame = this.frameOf(map);
    frame.addEventListener('click', this.handleClick, true);
    // Two clicks on a marker do not zoom the map.
    frame.addEventListener('dblclick', this.handleDoubleClick, true);
    frame.addEventListener('mousemove', this.handlePointer);
    frame.addEventListener('mouseleave', this.handlePointerLeave);
    this.keyboardButton.addEventListener('focus', this.handleFocus);
    this.keyboardButton.addEventListener('keydown', this.handleKey);
    this.keyboardButton.addEventListener('click', this.handleKeyboardClick);
    this.redraw();
    this.arrangeAhead();
    return this;
  }

  override onRemove(map: LeafletMap): this {
    cancelAnimationFrame(this.turnFrame);
    clearTimeout(this.aheadTimer);
    const frame = this.frameOf(map);
    frame.removeEventListener('click', this.handleClick, true);
    frame.removeEventListener('dblclick', this.handleDoubleClick, true);
    frame.removeEventListener('mousemove', this.handlePointer);
    frame.removeEventListener('mouseleave', this.handlePointerLeave);
    this.keyboardButton.removeEventListener('focus', this.handleFocus);
    this.keyboardButton.removeEventListener('keydown', this.handleKey);
    this.keyboardButton.removeEventListener('click', this.handleKeyboardClick);
    this.setHovered(undefined);
    this.canvas.remove();
    this.keyboardButton.remove();
    return this;
  }

  override getEvents(): Record<string, LeafletEventHandlerFn> {
    const update = () => this.update();
    const follow = () => this.follow();
    return {
      viewreset: update,
      zoom: follow,
      move: follow,
      movestart: () => clearTimeout(this.aheadTimer),
      moveend: () => {
        this.update();
        this.arrangeAhead();
      },
      resize: update,
      zoomanim: (event) => this.animateZoom(event as ZoomAnimEvent),
    };
  }

  /** Above the routes and areas. Leaflet's `getPane` would give the one for overlays, below them. */
  private markerPane(): HTMLElement | undefined {
    return this._map.getPane('markerPane');
  }

  /** The element around the map. Listening here comes before Leaflet, which listens on the map itself. */
  private frameOf(map: LeafletMap): HTMLElement {
    return map.getContainer().parentElement ?? map.getContainer();
  }

  /** The visible part of the map in pane pixels, with a margin given as a part of its size. */
  private visibleArea(margin: number): Bounds {
    const size = this._map.getSize();
    const corner = this._map.containerPointToLayerPoint(size.multiplyBy(-margin)).round();
    return new Bounds(corner, corner.add(size.multiplyBy(1 + 2 * margin)).ceil());
  }

  private currentView(): View {
    return { zoom: this._map.getZoom(), origin: this._map.getPixelOrigin() };
  }

  /** Whether the markers are drawn for another zoom than that of the map, which is so until a zoom ends. */
  private isStretched(): boolean {
    const { zoom, origin } = this.currentView();
    return this.view !== undefined && !(this.view.zoom === zoom && this.view.origin.equals(origin));
  }

  /** How to get from pane pixels as they were drawn to those of now: times `scale`, plus `shift`. */
  private stretch(): { scale: number; shift: Point } {
    const { zoom, origin } = this.currentView();
    const drawn = this.view ?? { zoom, origin };
    const scale = this._map.getZoomScale(zoom, drawn.zoom);
    return { scale, shift: drawn.origin.multiplyBy(scale).subtract(origin) };
  }

  /** While the map zooms, the drawn markers are stretched with it: drawing over a thousand takes longer than a frame. */
  private follow() {
    const pane = this.markerPane();
    if (!pane) return;
    if (this.isStretched()) {
      const { scale, shift } = this.stretch();
      DomUtil.setTransform(pane, shift, scale);
    } else {
      pane.style.transform = '';
      this.update();
    }
  }

  /** Draws again only if the map zoomed or moved past what is drawn. Panes move with the map by themselves. */
  private update() {
    const isCurrent =
      this.view !== undefined &&
      !this.isStretched() &&
      this.pixelRatio === window.devicePixelRatio &&
      this.area?.contains(this.visibleArea(0));
    if (!isCurrent) this.redraw();
  }

  private redraw() {
    // Leaflet has no view until the map is ready; `viewreset` follows.
    if (this._map) this.draw(this.currentView());
  }

  private draw(view: View) {
    if (this.pixelRatio !== window.devicePixelRatio) {
      this.pixelRatio = window.devicePixelRatio;
      this.painter = new MarkerPainter(this.pixelRatio);
    }
    const isNewView = this.view?.zoom !== view.zoom || !this.view.origin.equals(view.origin);
    const area = this.visibleArea(CANVAS_MARGIN);
    this.view = view;
    this.area = area;
    const pane = this.markerPane();
    if (pane) pane.style.transform = '';
    const { markers, offsets } = this.arrangementAt(view.zoom);
    this.placed = markers.map((drawn) => this.place(drawn, view, offsets.get(drawn)));
    this.focused = this.sameAgain(this.focused);
    // The pointer is over something else now; its next move finds out what.
    if (isNewView) this.setHovered(undefined);

    const min = area.getTopLeft();
    const size = area.getSize();
    const width = Math.round(size.x * this.pixelRatio);
    const height = Math.round(size.y * this.pixelRatio);
    // Setting the size also clears the canvas, but is slow.
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
      this.canvas.style.width = `${size.x}px`;
      this.canvas.style.height = `${size.y}px`;
    }
    DomUtil.setPosition(this.canvas, min);

    const context = this.canvas.getContext('2d');
    if (!context) return;
    context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    context.clearRect(0, 0, size.x, size.y);
    const paint = ({ drawn, center, size: side, climbTop }: PlacedMarker) => {
      const x = center.x - min.x;
      const y = center.y - min.y;
      if (x < -side || y < -side || x > size.x + side || y > size.y + side) return;
      this.painter.paint(context, drawn, { center: { x, y }, size: side, climbTop }, this.rotation);
    };
    // Under all badges, or a line would cross those beside it.
    for (const { center, home } of this.placed) {
      if (home) this.painter.paintLine(context, { x: center.x - min.x, y: center.y - min.y }, home);
    }
    this.placed.forEach(paint);
    // The marker under the pointer comes to the top.
    if (this.hovered) paint(this.hovered);
    this.placeKeyboardButton();
  }

  /** Markers that would lie over each other are groups, or zoomed in, moved apart. */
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

  /** Finds out what to draw at the zoom levels around this one, one after another while the map is at rest. */
  private arrangeAhead() {
    // Leaflet has no map here before the layer is added, which calls this again.
    if (!this._map) return;
    clearTimeout(this.aheadTimer);
    this.aheadTimer = setTimeout(() => {
      const map = this._map;
      const now = Math.floor(map.getZoom() / GROUP_ZOOM_STEP);
      const next = GROUP_STEPS_AHEAD.map((steps) => (now + steps) * GROUP_ZOOM_STEP).find(
        (zoom) =>
          zoom >= map.getMinZoom() && zoom <= map.getMaxZoom() && !this.arrangements.has(zoom),
      );
      if (next === undefined) return;
      for (const { look } of this.arrangementAt(next).markers) this.painter.badge(look);
      this.arrangeAhead();
    }, GROUP_AHEAD_DELAY);
  }

  /** The badge that stands for the same marker now, which can be in another group than before. */
  private sameAgain(before: DrawnMarker | undefined): DrawnMarker | undefined {
    if (!before) return undefined;
    const isSame = ({ marker, climbTop }: DrawnMarker) =>
      marker.id === before.marker.id && !climbTop === !before.climbTop;
    return this.placed.find(({ drawn }) => isSame(drawn) || drawn.members?.some(isSame))?.drawn;
  }

  /** Opens a marker, or zooms in on a group until it comes apart. */
  private open({ marker, members, spot }: DrawnMarker) {
    if (!members) {
      this.onSelect(marker);
      return;
    }
    const { width, height } = this.frameOf(this._map).getBoundingClientRect();
    this._map.setView(
      toLatLng(spot, this.image),
      zoomToSplit(members, { width, height }, this._map.getZoom()),
    );
  }

  private place(drawn: DrawnMarker, view: View, offset?: Position): PlacedMarker {
    const { spot, climbTop, look } = drawn;
    const inPane = (point: Position) =>
      this._map.project(toLatLng(point, this.image), view.zoom).subtract(view.origin).round();
    if (!climbTop && offset) {
      // Moved on the screen, while the panes are turned with the map.
      const { x, y } = rotatePoint(offset, -this.rotation);
      return {
        drawn,
        center: inPane(spot).add([x, y]),
        size: look.size,
        home: { x: -x, y: -y },
      };
    }
    if (!climbTop) return { drawn, center: inPane(spot), size: look.size };

    // Placed from the top's badge, so the two stay beside each other at every zoom.
    const scale = this._map.getZoomScale(view.zoom, 0);
    const size = climbSize(view.zoom, look.size);
    const { x, y } = climbOffset(climbTop, spot, scale, size.minLength);
    return {
      drawn,
      center: inPane(climbTop).add([x, y]),
      size: look.size * size.bottom,
      climbTop: { x: -x, y: -y },
    };
  }

  private latLngOf({ spot }: DrawnMarker): LatLngTuple {
    return toLatLng(spot, this.image);
  }

  /**
   * Draws the markers where they will be after a zoom step, and moves them there from where they are with one
   * animation that keeps step with the map's own.
   */
  private animateZoom({ center, zoom }: ZoomAnimEvent) {
    const pane = this.markerPane();
    // Leaflet also sends this event for every move of a pinch, which it does not animate.
    const isAnimated = this._map.getPane('mapPane')?.classList.contains('leaflet-zoom-anim');
    if (!pane || !isAnimated) return;

    const origin = this._map
      .project(center, zoom)
      .subtract(this._map.getSize().divideBy(2))
      .subtract(this._map.containerPointToLayerPoint([0, 0]))
      .round();
    // Where the present corner of the pane will be.
    const corner = this._map.project(this._map.layerPointToLatLng([0, 0]), zoom).subtract(origin);
    const scale = this._map.getZoomScale(this._map.getZoom(), zoom);
    this.draw({ zoom, origin });

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = `translate(${-corner.x * scale}px, ${-corner.y * scale}px) scale(${scale})`;
    pane.animate([{ transform: start }, { transform: 'none' }], ZOOM_ANIMATION);
  }

  private readonly followTurn = () => {
    const shown = Number.parseFloat(getComputedStyle(this._map.getContainer()).rotate) || 0;
    this.rotation = shown;
    this.redraw();
    if (shown !== this.targetRotation) this.turnFrame = requestAnimationFrame(this.followTurn);
  };

  /** The marker under the pointer, unless a popup or a panel lies over the map there. */
  private markerUnder(event: MouseEvent): PlacedMarker | undefined {
    const { target } = event;
    const panes = this._map.getPane('mapPane');
    if (!(target instanceof Element) || !panes) return undefined;
    const isOnMap = target === this._map.getContainer() || panes.contains(target);
    if (!isOnMap || this._map.getPane('popupPane')?.contains(target)) return undefined;
    // The keyboard's button, or one that lies on the map, such as stairs.
    if (target.closest('button')) return undefined;

    const { scale, shift } = this.stretch();
    const point = this._map.mouseEventToLayerPoint(event).subtract(shift).divideBy(scale);
    // It was drawn on top, so it is also the one that is picked.
    if (this.hovered && badgeAt([this.hovered], point, this.rotation)) return this.hovered;
    return badgeAt(this.placed, point, this.rotation);
  }

  private setHovered(marker: PlacedMarker | undefined) {
    if (this.hovered === marker) return;
    this.hovered = marker;
    const container = this._map.getContainer();
    container.classList.toggle('is-over-marker', marker !== undefined);
    if (marker) container.title = marker.drawn.name;
    else container.removeAttribute('title');
  }

  private readonly handlePointer = (event: MouseEvent) => {
    // Showing the marker under the pointer means drawing, which waits until the zoom ends.
    if (this.isStretched()) return;
    const before = this.hovered;
    // While the map is dragged the markers move with the pointer.
    if (event.buttons === 0) this.setHovered(this.markerUnder(event));
    if (this.hovered !== before) this.redraw();
  };

  private readonly handlePointerLeave = () => {
    if (!this.hovered) return;
    this.setHovered(undefined);
    if (!this.isStretched()) this.redraw();
  };

  private readonly handleClick = (event: MouseEvent) => {
    // The click that ends a drag is not meant for the marker under it.
    if (this._map.dragging.moved()) return;
    const marker = this.markerUnder(event);
    if (!marker) return;
    event.stopPropagation();
    this.open(marker.drawn);
  };

  private readonly handleDoubleClick = (event: MouseEvent) => {
    if (this.markerUnder(event)) event.stopPropagation();
  };

  private readonly handleKeyboardClick = (event: MouseEvent) => {
    event.stopPropagation();
    if (this.focused) this.open(this.focused);
  };

  private readonly handleFocus = () => {
    if (this.focused || !this._map) return;
    const middle = this._map.containerPointToLayerPoint(this._map.getSize().divideBy(2));
    this.focusMarker(nearestBadge(this.placed, middle));
  };

  private readonly handleKey = (event: KeyboardEvent) => {
    const direction = ARROW_DIRECTIONS[event.key as keyof typeof ARROW_DIRECTIONS];
    if (!direction) return;
    // Otherwise the page scrolls and Leaflet moves the map.
    event.preventDefault();
    event.stopPropagation();
    const from = this.placed.find(({ drawn }) => drawn === this.focused);
    if (from) {
      this.focusMarker(
        badgeTowards(this.placed, from.center, rotatePoint(direction, -this.rotation)),
      );
    }
  };

  private focusMarker(marker: PlacedMarker | undefined) {
    if (!marker) return;
    this.focused = marker.drawn;
    this.placeKeyboardButton();
    this._map.panInside(this.latLngOf(marker.drawn), {
      padding: [KEYBOARD_PAN_PADDING, KEYBOARD_PAN_PADDING],
    });
  }

  /** Puts the button around the marker it stands for, where its focus ring shows. */
  private placeKeyboardButton() {
    const button = this.keyboardButton;
    const place = this.placed.find(({ drawn }) => drawn === this.focused);
    if (!place) {
      button.setAttribute('aria-label', this.texts.keyboardHint);
      return;
    }
    // A group that came apart is another marker now.
    button.setAttribute('aria-label', place.drawn.name);
    const { center, size } = place;
    button.style.width = `${size}px`;
    button.style.height = `${size}px`;
    button.style.rotate = `${-this.rotation}deg`;
    button.style.left = `${center.x - size / 2}px`;
    button.style.top = `${center.y - size / 2}px`;
  }
}
