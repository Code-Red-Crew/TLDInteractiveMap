import { WHEEL_LINE_PIXELS } from '../../constants/map';
import {
  DRAG_SLACK,
  FINGER_TILT_SLACK,
  FINGER_TURN_SLACK,
  KEY_MOVE_PART,
  RAISED_LEAST,
  TILT_PER_PIXEL,
  TILT_STEP,
  TOP_TILT,
  TURN_PER_PIXEL,
  TURN_STEP,
  ZOOM_PER_WHEEL,
  ZOOM_STEP,
} from '../../constants/terrain';
import type { Point, Size } from '../../types/geometry';
import type { Land, OrbitView, Position3 } from '../../types/space';
import {
  anchored,
  axesOf,
  dragged,
  eyeOf,
  glided,
  landUnder,
  levelUnder,
  startView,
  withinLimits,
  zoomed,
} from '../../utils/orbitView';
import { groundAt } from '../../utils/land';
import { northUp } from '../../utils/rotation';

interface OrbitHandlers {
  onView: (view: OrbitView) => void;
  onClick: (point: Point) => void;
  /** The pointer rests on a point, or on nothing. */
  onHover: (point: Point | undefined) => void;
}

const middleOf = ([a, b]: readonly [Point, Point]): Point => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
const apart = ([a, b]: readonly [Point, Point]) => Math.hypot(a.x - b.x, a.y - b.y);
const angleOf = ([a, b]: readonly [Point, Point]) =>
  (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
/** The short way round. */
const turnBetween = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/** Moves the view of a 3D map with the mouse, fingers and keys. */
export class OrbitControls {
  private readonly element: HTMLElement;
  private readonly land: Land;
  private readonly handlers: OrbitHandlers;
  private readonly listening = new AbortController();
  private readonly pointers = new Map<number, Point>();
  private view: OrbitView | undefined;
  private goal: OrbitView | undefined;
  private frame = 0;
  private frameTime = 0;
  /** Since the first pointer went down: how it is used. */
  private hasMoved = false;
  private isTurning = false;
  private grabbedHeight = 0;
  private fingers:
    { start: readonly [Point, Point]; isTilting: boolean; isTurning: boolean } | undefined;

  /** A spot over the land that was gone to, such as a body on a rock: the view stays with it while it is near. */
  private raised: Position3 | undefined;

  /** Starts with the whole map in view, or with `view`. */
  constructor(element: HTMLElement, land: Land, handlers: OrbitHandlers, view?: OrbitView) {
    this.element = element;
    this.land = land;
    this.view = view && withinLimits(view, land);
    this.handlers = handlers;
    const { signal } = this.listening;
    element.addEventListener('pointerdown', this.handleDown, { signal });
    element.addEventListener('pointermove', this.handleMove, { signal });
    element.addEventListener('pointerup', this.handleUp, { signal });
    element.addEventListener('pointercancel', this.handleUp, { signal });
    element.addEventListener('pointerleave', this.handleLeave, { signal });
    element.addEventListener('wheel', this.handleWheel, { passive: false, signal });
    element.addEventListener('dblclick', this.handleDoubleClick, { signal });
    element.addEventListener('contextmenu', this.handleMenu, { signal });
    element.addEventListener('keydown', this.handleKey, { signal });
  }

  /** The element may stay on the page and get other controls. */
  dispose() {
    this.listening.abort();
    cancelAnimationFrame(this.frame);
  }

  current(): OrbitView {
    this.view ??= startView(this.land, this.screen());
    return this.view;
  }

  /** Goes there with a short glide, or at once for players who want no motion. */
  goTo(goal: OrbitView) {
    this.goal = withinLimits(goal, this.land);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.jumpTo(this.goal);
      return;
    }
    if (this.frame) return;
    this.frameTime = performance.now();
    this.frame = requestAnimationFrame(this.glide);
  }

  /** Goes to a spot that can be on a rock, which the land says nothing about. */
  goToSpot(goal: OrbitView) {
    const { x, y, z } = goal.target;
    this.raised = y > groundAt(this.land, x, z) + RAISED_LEAST ? goal.target : undefined;
    this.goTo(goal);
  }

  turn(steps: number) {
    const view = this.settled();
    this.goTo({ ...view, bearing: view.bearing + steps * TURN_STEP });
  }

  turnNorth() {
    const view = this.settled();
    this.goTo({ ...view, bearing: northUp(view.bearing) });
  }

  /** Looks straight down, or from there back from the side. */
  toggleTop() {
    const view = this.settled();
    this.goTo({
      ...view,
      tilt:
        view.tilt > (TOP_TILT + this.land.scale.startTilt) / 2
          ? this.land.scale.startTilt
          : TOP_TILT,
    });
  }

  /** Shows the whole map, as at the start. */
  fit() {
    const { bearing } = this.settled();
    this.goTo({ ...startView(this.land, this.screen()), bearing: northUp(bearing) });
  }

  tilt(steps: number) {
    const view = this.settled();
    this.goTo({ ...view, tilt: view.tilt + steps * TILT_STEP });
  }

  zoom(steps: number, point?: Point) {
    this.zoomBy(ZOOM_STEP ** steps, point);
  }

  private screen(): Size {
    // A hidden element has no size, which nothing can be divided by.
    return {
      width: Math.max(this.element.clientWidth, 1),
      height: Math.max(this.element.clientHeight, 1),
    };
  }

  /** Where the view is going, turning around the land in the middle of the screen. */
  private settled(): OrbitView {
    return this.goal ?? this.anchored();
  }

  /** The view with its target on what is in the middle of the screen. */
  private anchored(): OrbitView {
    const view = this.current();
    return this.isAtRaised(view) ? view : anchored(view, this.land, this.screen());
  }

  private isAtRaised({ target, distance }: OrbitView): boolean {
    const { raised } = this;
    return (
      raised !== undefined &&
      Math.hypot(target.x - raised.x, target.y - raised.y, target.z - raised.z) < distance / 2
    );
  }

  /** What is under a point of the screen: the land, or a level as high as the rock that the view is at. */
  private under(view: OrbitView, point: Point): Position3 | undefined {
    if (!this.isAtRaised(view)) return landUnder(view, this.land, this.screen(), point);
    return levelUnder(view, this.screen(), point, view.target.y);
  }

  private zoomBy(factor: number, point?: Point) {
    const spot = point && this.under(this.current(), point);
    this.goTo(zoomed(this.settled(), this.land, factor, spot));
  }

  private jumpTo(view: OrbitView) {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.goal = undefined;
    this.view = withinLimits(view, this.land);
    this.handlers.onView(this.view);
  }

  private readonly glide = (time: number) => {
    this.frame = 0;
    if (!this.goal) return;
    const next = glided(this.current(), this.goal, Math.max(time - this.frameTime, 0));
    this.frameTime = time;
    this.view = withinLimits(next, this.land);
    this.handlers.onView(this.view);
    if (next === this.goal) this.goal = undefined;
    else this.frame = requestAnimationFrame(this.glide);
  };

  private pointOf({ clientX, clientY }: MouseEvent): Point {
    const { left, top } = this.element.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }

  /** From here on the land follows the pointer. */
  private grab(point: Point) {
    const view = this.anchored();
    this.jumpTo(view);
    const height = this.under(view, point)?.y ?? view.target.y;
    // Land as high as the eye would move endlessly far.
    this.grabbedHeight = Math.min(height, eyeOf(view).y - view.distance * 0.15);
  }

  private twoFingers(): readonly [Point, Point] | undefined {
    const [first, second] = [...this.pointers.values()];
    return first && second && [first, second];
  }

  private readonly handleDown = (event: PointerEvent) => {
    this.element.setPointerCapture(event.pointerId);
    this.handlers.onHover(undefined);
    if (this.pointers.size === 0) {
      this.hasMoved = false;
      this.isTurning = event.button === 2 || event.ctrlKey || event.shiftKey;
    }
    this.pointers.set(event.pointerId, this.pointOf(event));
    const start = this.twoFingers();
    this.fingers = start && { start, isTilting: false, isTurning: false };
    this.grab(start ? middleOf(start) : this.pointOf(event));
  };

  private readonly handleMove = (event: PointerEvent) => {
    const point = this.pointOf(event);
    const before = this.pointers.get(event.pointerId);
    if (!before) {
      this.handlers.onHover(point);
      return;
    }
    const fingersBefore = this.twoFingers();
    if (!this.hasMoved) {
      if (Math.hypot(point.x - before.x, point.y - before.y) < DRAG_SLACK) return;
      this.hasMoved = true;
    }
    this.pointers.set(event.pointerId, point);
    const fingers = this.twoFingers();
    if (fingers && fingersBefore) {
      this.followFingers(fingersBefore, fingers);
      return;
    }
    const view = this.current();
    this.jumpTo(
      this.isTurning
        ? {
            ...view,
            bearing: view.bearing + (point.x - before.x) * TURN_PER_PIXEL,
            tilt: view.tilt + (point.y - before.y) * TILT_PER_PIXEL,
          }
        : dragged(view, this.screen(), before, point, this.grabbedHeight),
    );
  };

  /** Two fingers move, turn and zoom the map; moved up or down side by side they tilt it. */
  private followFingers(before: readonly [Point, Point], now: readonly [Point, Point]) {
    const { fingers } = this;
    if (!fingers) return;
    const view = this.current();
    const { start } = fingers;
    const moved = [now[0].y - start[0].y, now[1].y - start[1].y] as const;
    const isSideBySide = Math.abs(now[0].x - now[1].x) > Math.abs(now[0].y - now[1].y);
    if (
      !fingers.isTurning &&
      isSideBySide &&
      moved[0] * moved[1] > 0 &&
      Math.min(Math.abs(moved[0]), Math.abs(moved[1])) > FINGER_TILT_SLACK &&
      Math.abs(apart(now) - apart(start)) < FINGER_TILT_SLACK
    ) {
      fingers.isTilting = true;
    }
    const [from, to] = [middleOf(before), middleOf(now)];
    if (fingers.isTilting) {
      this.jumpTo({ ...view, tilt: view.tilt + (to.y - from.y) * TILT_PER_PIXEL });
      return;
    }
    if (Math.abs(turnBetween(angleOf(start), angleOf(now))) > FINGER_TURN_SLACK) {
      fingers.isTurning = true;
    }
    const spot = this.under(view, from);
    const nearer = zoomed(view, this.land, apart(now) / Math.max(apart(before), 1), spot);
    const turned = fingers.isTurning
      ? { ...nearer, bearing: nearer.bearing - turnBetween(angleOf(before), angleOf(now)) }
      : nearer;
    this.jumpTo(dragged(turned, this.screen(), from, to, this.grabbedHeight));
  }

  private readonly handleUp = (event: PointerEvent) => {
    if (!this.pointers.delete(event.pointerId)) return;
    this.fingers = undefined;
    const [left] = this.pointers.values();
    if (left) {
      // The other finger goes on moving the map from where it is.
      this.hasMoved = true;
      this.grab(left);
      return;
    }
    if (!this.hasMoved && event.type === 'pointerup' && event.button === 0) {
      this.handlers.onClick(this.pointOf(event));
    }
  };

  private readonly handleLeave = () => this.handlers.onHover(undefined);

  private readonly handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    const pixels =
      event.deltaMode === WheelEvent.DOM_DELTA_LINE
        ? event.deltaY * WHEEL_LINE_PIXELS
        : event.deltaY;
    this.zoomBy(2 ** (-pixels * ZOOM_PER_WHEEL), this.pointOf(event));
  };

  private readonly handleDoubleClick = (event: MouseEvent) => this.zoom(1, this.pointOf(event));

  /** The right button turns the map. */
  private readonly handleMenu = (event: Event) => event.preventDefault();

  private readonly handleKey = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const move = (right: number, ahead: number) => () => {
      const view = this.settled();
      const { right: across } = axesOf(view);
      const way = view.distance * KEY_MOVE_PART;
      const { target } = view;
      this.goTo({
        ...view,
        target: {
          ...target,
          x: target.x + (across.x * right + across.z * ahead) * way,
          z: target.z + (across.z * right - across.x * ahead) * way,
        },
      });
    };
    const { shiftKey } = event;
    const actions: Partial<Record<string, () => void>> = {
      ArrowLeft: shiftKey ? () => this.turn(-1) : move(-1, 0),
      ArrowRight: shiftKey ? () => this.turn(1) : move(1, 0),
      ArrowUp: shiftKey ? () => this.tilt(1) : move(0, 1),
      ArrowDown: shiftKey ? () => this.tilt(-1) : move(0, -1),
      '+': () => this.zoom(1),
      '=': () => this.zoom(1),
      '-': () => this.zoom(-1),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };
}
